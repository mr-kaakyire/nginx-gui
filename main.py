import shutil
import tempfile
import time
from fastapi import FastAPI, Request, HTTPException
from pydantic import BaseModel
from pathlib import Path
from typing import List, Optional
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import subprocess
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = FastAPI()

# Create backup directory with proper permissions
def get_backup_dir():
    """Get backup directory, creating it with proper permissions if needed"""
    backup_dir = Path("/var/backups/nginx-conf")
    
    if not backup_dir.exists():
        try:
            backup_dir.mkdir(parents=True, exist_ok=True)
        except PermissionError:
            # Try to create with sudo if permission denied
            try:
                subprocess.run(["sudo", "mkdir", "-p", str(backup_dir)], check=True)
                # Set permissions so the current user can write to it
                current_user = os.getenv('USER', 'www-data')
                subprocess.run(["sudo", "chown", current_user, str(backup_dir)], check=True)
                print(f"Created backup directory {backup_dir} with sudo")
            except subprocess.CalledProcessError as e:
                print(f"Warning: Could not create backup directory {backup_dir}: {e}")
                # Fallback to local directory
                backup_dir = Path("./backups")
                backup_dir.mkdir(parents=True, exist_ok=True)
                print(f"Using fallback backup directory: {backup_dir}")
    
    return backup_dir

# Initialize variables
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "dev-token")
BACKUP_DIR = get_backup_dir()
NGINX_CONF = Path("/etc/nginx/nginx.conf")

# Add CORS middleware first
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Your frontend URLs
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all headers
)

# Add auth middleware after CORS
@app.middleware("http")
async def auth_middleware(request: Request, call_next):
    # Allow CORS preflight requests to pass through
    if request.method == "OPTIONS":
        return await call_next(request)
    
    token = request.headers.get("x-admin-token") or request.query_params.get("token")
    if request.url.path.startswith("/open") or request.url.path.startswith("/docs"):
        return await call_next(request)
    if token != ADMIN_TOKEN:
        return JSONResponse(status_code=401, content={"detail": "Unauthorized"})
    return await call_next(request)

class FileContent(BaseModel):
    content: str

def run_cmd(cmd: List[str], check=True, capture_output=True, text=True):
    res = subprocess.run(cmd, check=check, capture_output=capture_output, text=text)
    return res

def nginx_test() -> tuple[bool, str]:
    r = run_cmd(["nginx", "-t"], check=False)
    ok = (r.returncode == 0)
    out = (r.stdout or "") + (r.stderr or "")
    return ok, out

def nginx_reload() -> tuple[bool, str]:
    r = run_cmd(["nginx", "-s", "reload"], check=False)
    ok = (r.returncode == 0)
    out = (r.stdout or "") + (r.stderr or "")
    return ok, out

@app.get("/config", response_model=dict)
def get_config():
    """Get the complete nginx.conf file"""
    if not NGINX_CONF.exists():
        raise HTTPException(404, "nginx.conf not found")
    return {"content": NGINX_CONF.read_text(encoding="utf8")}

@app.post("/config", response_model=dict)
def update_config(payload: FileContent):
    """Replace the entire nginx.conf file"""
    
    # Create backup of current nginx.conf
    ts = int(time.time() * 1000)
    if NGINX_CONF.exists():
        bak = BACKUP_DIR / f"nginx.conf.{ts}.bak"
        shutil.copy2(NGINX_CONF, bak)
        
    # Write to temporary file first (atomic operation)
    tmpfd, tmpname = tempfile.mkstemp(suffix=".tmp")
    try:
        with os.fdopen(tmpfd, "w", encoding="utf8") as fh:
            fh.write(payload.content)
        os.replace(tmpname, str(NGINX_CONF))
    except Exception as e:
        if os.path.exists(tmpname):
            os.remove(tmpname)
        raise HTTPException(500, f"Write failed: {e}")
    
    # Test configuration
    ok, out = nginx_test()
    if not ok:
        # Restore backup if test fails
        backups = sorted(BACKUP_DIR.glob("nginx.conf.*.bak"))
        if backups:
            shutil.copy2(backups[-1], NGINX_CONF)
        raise HTTPException(status_code=400, detail={"nginx_test_failed": out})
    
    # Reload nginx
    ok, out = nginx_reload()
    if not ok:
        raise HTTPException(status_code=500, detail={"reload_failed": out})
    
    return {"ok": True}

@app.post("/test", response_model=dict)
def test_config(payload: FileContent):
    """Test nginx configuration without applying it"""
    
    # Create temporary nginx.conf for testing
    test_name = f"nginx_test_{int(time.time()*1000)}.conf"
    test_file = Path("/tmp") / test_name
    temp_prefix = f"/tmp/nginx_test_{int(time.time()*1000)}"
    
    try:
        # Create a modified config that uses temporary paths for testing
        modified_config = payload.content
        
        # Replace problematic paths with temporary ones for testing
        replacements = {
            '/var/log/nginx/error.log': f'{temp_prefix}_error.log',
            '/var/log/nginx/access.log': f'{temp_prefix}_access.log',
            '/run/nginx.pid': f'{temp_prefix}.pid',
            '/var/run/nginx.pid': f'{temp_prefix}.pid',
        }
        
        for original, replacement in replacements.items():
            modified_config = modified_config.replace(original, replacement)
        
        # Write the modified config to temp file
        test_file.write_text(modified_config, encoding="utf8")
        
        # Test with the temporary file
        result = run_cmd([
            "nginx", 
            "-t", 
            "-c", str(test_file),
            "-p", "/tmp/",  # Set prefix to /tmp to avoid permission issues
        ], check=False)
        
        ok = (result.returncode == 0)
        out = (result.stdout or "") + (result.stderr or "")
        
        # Clean up test file
        test_file.unlink(missing_ok=True)
        
        if not ok:
            return {"ok": False, "detail": out}
        return {"ok": True, "detail": "Configuration syntax is valid"}
        
    except Exception as e:
        # Clean up on error
        test_file.unlink(missing_ok=True)
        raise HTTPException(500, f"Test failed: {e}")

@app.get("/backups", response_model=dict)
def list_backups():
    """List all nginx.conf backup files"""
    items = sorted([p.name for p in BACKUP_DIR.glob("nginx.conf.*.bak")])
    return {"backups": items}

@app.post("/backups/{backup_name}/restore", response_model=dict)
def restore_backup(backup_name: str):
    """Restore nginx.conf from a specific backup"""
    
    backup_file = BACKUP_DIR / backup_name
    if not backup_file.exists():
        raise HTTPException(404, "Backup not found")
    
    # Verify it's a valid nginx.conf backup
    if not backup_name.startswith("nginx.conf.") or not backup_name.endswith(".bak"):
        raise HTTPException(400, "Invalid backup file name")
    
    # Create a backup of current config before restoring
    ts = int(time.time() * 1000)
    if NGINX_CONF.exists():
        current_backup = BACKUP_DIR / f"nginx.conf.{ts}.bak"
        shutil.copy2(NGINX_CONF, current_backup)
    
    # Restore the backup
    shutil.copy2(backup_file, NGINX_CONF)
    
    # Test configuration
    ok, out = nginx_test()
    if not ok:
        raise HTTPException(400, detail={"nginx_test_failed": out})
    
    # Reload nginx
    ok, out = nginx_reload()
    if not ok:
        raise HTTPException(500, detail={"reload_failed": out})
    
    return {"ok": True}

@app.get("/info", response_model=dict)
def get_info():
    """Get system information"""
    info = {
        "nginx_conf_path": str(NGINX_CONF),
        "backup_dir": str(BACKUP_DIR),
        "nginx_conf_exists": NGINX_CONF.exists(),
        "backup_dir_exists": BACKUP_DIR.exists(),
    }
    
    return info