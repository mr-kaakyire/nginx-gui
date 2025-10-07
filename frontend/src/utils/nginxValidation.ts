export interface ValidationRule {
  pattern?: RegExp;
  validator?: (value: string) => boolean;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface DirectiveInfo {
  description: string;
  example: string;
  validation: ValidationRule[];
  context: string[];
}

export const nginxDirectives: Record<string, DirectiveInfo> = {
  // Main context directives
  worker_processes: {
    description: "Sets the number of worker processes",
    example: "auto or 1, 2, 4, etc.",
    validation: [
      {
        pattern: /^(auto|\d+)$/,
        message: "Must be 'auto' or a positive number"
      }
    ],
    context: ["main"]
  },
  worker_connections: {
    description: "Sets the maximum number of simultaneous connections per worker process",
    example: "1024",
    validation: [
      {
        pattern: /^\d+$/,
        message: "Must be a positive number"
      },
      {
        validator: (value) => parseInt(value) > 0 && parseInt(value) <= 65535,
        message: "Must be between 1 and 65535"
      }
    ],
    context: ["events"]
  },
  user: {
    description: "Defines user and group credentials used by worker processes",
    example: "nginx or www-data",
    validation: [
      {
        pattern: /^[a-zA-Z_][a-zA-Z0-9_-]*(\s+[a-zA-Z_][a-zA-Z0-9_-]*)?$/,
        message: "Must be a valid username or username group"
      }
    ],
    context: ["main"]
  },
  pid: {
    description: "Defines a file that will store the process ID of the main process",
    example: "/var/run/nginx.pid",
    validation: [
      {
        pattern: /^\/[\w\-\/\.]+\.pid$/,
        message: "Must be a valid file path ending with .pid"
      }
    ],
    context: ["main"]
  },
  error_log: {
    description: "Configures logging of errors",
    example: "/var/log/nginx/error.log warn",
    validation: [
      {
        pattern: /^\/[\w\-\/\.]+\.log(\s+(debug|info|notice|warn|error|crit|alert|emerg))?$/,
        message: "Must be a valid log file path with optional log level"
      }
    ],
    context: ["main", "http", "server", "location"]
  },
  access_log: {
    description: "Sets the path, format, and configuration for a buffered log write",
    example: "/var/log/nginx/access.log",
    validation: [
      {
        pattern: /^(off|\/[\w\-\/\.]+\.log(\s+\w+)?)$/,
        message: "Must be 'off' or a valid log file path with optional format"
      }
    ],
    context: ["http", "server", "location"]
  },

  // HTTP context directives
  include: {
    description: "Includes another file, or files matching the specified mask",
    example: "/etc/nginx/mime.types",
    validation: [
      {
        pattern: /^\/[\w\-\/\.\*]+$/,
        message: "Must be a valid file path"
      }
    ],
    context: ["main", "http", "server", "location"]
  },
  default_type: {
    description: "Defines the default MIME type of a response",
    example: "application/octet-stream",
    validation: [
      {
        pattern: /^[\w\-]+\/[\w\-\+]+$/,
        message: "Must be a valid MIME type (e.g., text/html)"
      }
    ],
    context: ["http", "server", "location"]
  },
  sendfile: {
    description: "Enables or disables the use of sendfile()",
    example: "on",
    validation: [
      {
        pattern: /^(on|off)$/,
        message: "Must be 'on' or 'off'"
      }
    ],
    context: ["http", "server", "location"]
  },
  tcp_nopush: {
    description: "Enables or disables the use of the TCP_NOPUSH socket option on FreeBSD",
    example: "on",
    validation: [
      {
        pattern: /^(on|off)$/,
        message: "Must be 'on' or 'off'"
      }
    ],
    context: ["http", "server", "location"]
  },
  tcp_nodelay: {
    description: "Enables or disables the use of the TCP_NODELAY option",
    example: "on",
    validation: [
      {
        pattern: /^(on|off)$/,
        message: "Must be 'on' or 'off'"
      }
    ],
    context: ["http", "server", "location"]
  },
  keepalive_timeout: {
    description: "Sets a timeout during which a keep-alive client connection will stay open",
    example: "65s",
    validation: [
      {
        pattern: /^\d+[smhd]?$/,
        message: "Must be a number with optional time unit (s, m, h, d)"
      }
    ],
    context: ["http", "server", "location"]
  },
  client_max_body_size: {
    description: "Sets the maximum allowed size of the client request body",
    example: "1m",
    validation: [
      {
        pattern: /^\d+[kmg]?$/i,
        message: "Must be a number with optional size unit (k, m, g)"
      }
    ],
    context: ["http", "server", "location"]
  },
  gzip: {
    description: "Enables or disables gzipping of responses",
    example: "on",
    validation: [
      {
        pattern: /^(on|off)$/,
        message: "Must be 'on' or 'off'"
      }
    ],
    context: ["http", "server", "location"]
  },
  gzip_types: {
    description: "Enables gzipping of responses for the specified MIME types",
    example: "text/plain text/css application/json",
    validation: [
      {
        pattern: /^[\w\-\/\+\s]+$/,
        message: "Must be a space-separated list of MIME types"
      }
    ],
    context: ["http", "server", "location"]
  },

  // Server context directives
  listen: {
    description: "Sets the address and port for IP, or the path for a UNIX-domain socket",
    example: "80 or 443 ssl or [::]:80",
    validation: [
      {
        pattern: /^(\d+|[\w\.\:]+:\d+|\[\:\:\]:\d+)(\s+(ssl|http2|spdy))*$/,
        message: "Must be a valid port number or address:port combination"
      }
    ],
    context: ["server"]
  },
  server_name: {
    description: "Sets names of a virtual server",
    example: "example.com www.example.com",
    validation: [
      {
        pattern: /^[\w\.\-\s\*]+$/,
        message: "Must be valid domain names separated by spaces"
      }
    ],
    context: ["server"]
  },
  root: {
    description: "Sets the root directory for requests",
    example: "/var/www/html",
    validation: [
      {
        pattern: /^\/[\w\-\/\.]*$/,
        message: "Must be a valid absolute path"
      }
    ],
    context: ["http", "server", "location"]
  },
  index: {
    description: "Defines files that will be used as an index",
    example: "index.html index.htm",
    validation: [
      {
        pattern: /^[\w\.\-\s]+$/,
        message: "Must be valid filenames separated by spaces"
      }
    ],
    context: ["http", "server", "location"]
  },

  // Location context directives
  try_files: {
    description: "Checks the existence of files in the specified order",
    example: "$uri $uri/ =404",
    validation: [
      {
        pattern: /^[\w\$\/\.\-\s=]+$/,
        message: "Must be valid file paths or variables"
      }
    ],
    context: ["server", "location"]
  },
  proxy_pass: {
    description: "Sets the protocol and address of a proxied server",
    example: "http://backend or http://127.0.0.1:8080",
    validation: [
      {
        pattern: /^https?:\/\/[\w\.\-:\/]+$/,
        message: "Must be a valid HTTP/HTTPS URL"
      }
    ],
    context: ["location"]
  },
  proxy_set_header: {
    description: "Allows redefining or appending fields to the request header",
    example: "Host $host",
    validation: [
      {
        pattern: /^[\w\-]+\s+.+$/,
        message: "Must be in format 'Header-Name value'"
      }
    ],
    context: ["http", "server", "location"]
  },
  return: {
    description: "Stops processing and returns the specified code to a client",
    example: "301 https://example.com$request_uri",
    validation: [
      {
        pattern: /^(30[1-8]|40[0-9]|41[0-9]|42[0-9]|50[0-9])(\s+.+)?$/,
        message: "Must be a valid HTTP status code with optional URL"
      }
    ],
    context: ["server", "location"]
  },

  // SSL/TLS directives
  ssl_certificate: {
    description: "Specifies a file with the certificate in the PEM format",
    example: "/etc/ssl/certs/nginx.crt",
    validation: [
      {
        pattern: /^\/[\w\-\/\.]+\.(crt|pem)$/,
        message: "Must be a valid certificate file path ending with .crt or .pem"
      }
    ],
    context: ["http", "server"]
  },
  ssl_certificate_key: {
    description: "Specifies a file with the secret key in the PEM format",
    example: "/etc/ssl/private/nginx.key",
    validation: [
      {
        pattern: /^\/[\w\-\/\.]+\.(key|pem)$/,
        message: "Must be a valid key file path ending with .key or .pem"
      }
    ],
    context: ["http", "server"]
  },
  ssl_protocols: {
    description: "Enables the specified protocols",
    example: "TLSv1.2 TLSv1.3",
    validation: [
      {
        pattern: /^(SSLv2|SSLv3|TLSv1|TLSv1\.1|TLSv1\.2|TLSv1\.3)(\s+(SSLv2|SSLv3|TLSv1|TLSv1\.1|TLSv1\.2|TLSv1\.3))*$/,
        message: "Must be valid SSL/TLS protocol versions"
      }
    ],
    context: ["http", "server"]
  },
  ssl_ciphers: {
    description: "Specifies the enabled ciphers",
    example: "HIGH:!aNULL:!MD5",
    validation: [
      {
        pattern: /^[A-Za-z0-9:!@+\-_]+$/,
        message: "Must be a valid cipher specification"
      }
    ],
    context: ["http", "server"]
  },
  ssl_session_cache: {
    description: "Sets the types and sizes of caches that store session parameters",
    example: "shared:SSL:10m",
    validation: [
      {
        pattern: /^(off|none|builtin(:\d+)?|shared:[A-Za-z0-9_]+:\d+[kmg]?)$/,
        message: "Must be 'off', 'none', 'builtin', or 'shared:name:size'"
      }
    ],
    context: ["http", "server"]
  },
  ssl_session_timeout: {
    description: "Specifies a time during which a client may reuse the session parameters",
    example: "5m",
    validation: [
      {
        pattern: /^\d+[smhd]?$/,
        message: "Must be a number with optional time unit (s, m, h, d)"
      }
    ],
    context: ["http", "server"]
  },

  // Proxy directives
  proxy_buffer_size: {
    description: "Sets the size of the buffer used for reading the first part of the response",
    example: "4k",
    validation: [
      {
        pattern: /^\d+[kmg]?$/i,
        message: "Must be a number with optional size unit (k, m, g)"
      }
    ],
    context: ["http", "server", "location"]
  },
  proxy_buffers: {
    description: "Sets the number and size of the buffers used for reading a response",
    example: "8 4k",
    validation: [
      {
        pattern: /^\d+\s+\d+[kmg]?$/i,
        message: "Must be in format 'number size' (e.g., '8 4k')"
      }
    ],
    context: ["http", "server", "location"]
  },
  proxy_busy_buffers_size: {
    description: "Controls the size of busy buffers",
    example: "8k",
    validation: [
      {
        pattern: /^\d+[kmg]?$/i,
        message: "Must be a number with optional size unit (k, m, g)"
      }
    ],
    context: ["http", "server", "location"]
  },
  proxy_connect_timeout: {
    description: "Defines a timeout for establishing a connection with a proxied server",
    example: "60s",
    validation: [
      {
        pattern: /^\d+[smhd]?$/,
        message: "Must be a number with optional time unit (s, m, h, d)"
      }
    ],
    context: ["http", "server", "location"]
  },
  proxy_read_timeout: {
    description: "Defines a timeout for reading a response from the proxied server",
    example: "60s",
    validation: [
      {
        pattern: /^\d+[smhd]?$/,
        message: "Must be a number with optional time unit (s, m, h, d)"
      }
    ],
    context: ["http", "server", "location"]
  },
  proxy_send_timeout: {
    description: "Sets a timeout for transmitting a request to the proxied server",
    example: "60s",
    validation: [
      {
        pattern: /^\d+[smhd]?$/,
        message: "Must be a number with optional time unit (s, m, h, d)"
      }
    ],
    context: ["http", "server", "location"]
  },
  proxy_cache: {
    description: "Defines a shared memory zone used for caching",
    example: "my_cache",
    validation: [
      {
        pattern: /^[A-Za-z0-9_]+$/,
        message: "Must be a valid cache zone name"
      }
    ],
    context: ["http", "server", "location"]
  },
  proxy_cache_path: {
    description: "Sets the path and other parameters of a cache",
    example: "/var/cache/nginx levels=1:2 keys_zone=my_cache:10m",
    validation: [
      {
        pattern: /^\/[\w\-\/\.]+(\s+[\w=:]+)*$/,
        message: "Must be a valid cache path with optional parameters"
      }
    ],
    context: ["http"]
  },
  proxy_cache_valid: {
    description: "Sets caching time for different response codes",
    example: "200 302 10m",
    validation: [
      {
        pattern: /^(\d+\s+)*\d+[smhd]?$/,
        message: "Must be response codes followed by time (e.g., '200 302 10m')"
      }
    ],
    context: ["http", "server", "location"]
  },

  // FastCGI directives
  fastcgi_pass: {
    description: "Sets the address of a FastCGI server",
    example: "127.0.0.1:9000 or unix:/var/run/php-fpm.sock",
    validation: [
      {
        pattern: /^([\w\.\-]+:\d+|unix:\/[\w\-\/\.]+\.sock)$/,
        message: "Must be a valid address:port or unix socket path"
      }
    ],
    context: ["location"]
  },
  fastcgi_param: {
    description: "Sets a parameter that should be passed to the FastCGI server",
    example: "SCRIPT_FILENAME $document_root$fastcgi_script_name",
    validation: [
      {
        pattern: /^[A-Z_]+\s+.+$/,
        message: "Must be in format 'PARAMETER_NAME value'"
      }
    ],
    context: ["http", "server", "location"]
  },
  fastcgi_index: {
    description: "Sets a file name that will be appended after a URI",
    example: "index.php",
    validation: [
      {
        pattern: /^[\w\.\-]+$/,
        message: "Must be a valid filename"
      }
    ],
    context: ["http", "server", "location"]
  },
  fastcgi_split_path_info: {
    description: "Defines a regular expression that captures a value for the $fastcgi_path_info variable",
    example: "^(.+\\.php)(/.+)$",
    validation: [
      {
        pattern: /^\^.+\$$/,
        message: "Must be a valid regular expression"
      }
    ],
    context: ["location"]
  },

  // Upstream directives
  upstream: {
    description: "Defines a group of servers",
    example: "backend { server 127.0.0.1:8080; }",
    validation: [
      {
        pattern: /^[A-Za-z0-9_]+$/,
        message: "Must be a valid upstream name"
      }
    ],
    context: ["http"]
  },
  server: {
    description: "Defines the address and other parameters of a server",
    example: "127.0.0.1:8080 weight=3",
    validation: [
      {
        pattern: /^[\w\.\-:]+(\s+[\w=]+)*$/,
        message: "Must be a valid server address with optional parameters"
      }
    ],
    context: ["upstream"]
  },
  ip_hash: {
    description: "Specifies that a group should use a load balancing method",
    example: "",
    validation: [],
    context: ["upstream"]
  },
  least_conn: {
    description: "Specifies that a group should use the least_conn load balancing method",
    example: "",
    validation: [],
    context: ["upstream"]
  },

  // Security and access control
  allow: {
    description: "Allows access for the specified network or address",
    example: "192.168.1.0/24 or all",
    validation: [
      {
        pattern: /^(all|\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}(\/\d{1,2})?|[0-9a-fA-F:]+)$/,
        message: "Must be 'all', IP address, or CIDR notation"
      }
    ],
    context: ["http", "server", "location"]
  },
  deny: {
    description: "Denies access for the specified network or address",
    example: "192.168.1.1 or all",
    validation: [
      {
        pattern: /^(all|\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}(\/\d{1,2})?|[0-9a-fA-F:]+)$/,
        message: "Must be 'all', IP address, or CIDR notation"
      }
    ],
    context: ["http", "server", "location"]
  },
  auth_basic: {
    description: "Enables validation of user name and password using HTTP Basic Authentication",
    example: "\"Restricted Area\"",
    validation: [
      {
        pattern: /^(off|"[^"]*")$/,
        message: "Must be 'off' or a quoted string"
      }
    ],
    context: ["http", "server", "location"]
  },
  auth_basic_user_file: {
    description: "Specifies a file that keeps user names and passwords",
    example: "/etc/nginx/.htpasswd",
    validation: [
      {
        pattern: /^\/[\w\-\/\.]+$/,
        message: "Must be a valid file path"
      }
    ],
    context: ["http", "server", "location"]
  },

  // Compression
  gzip_comp_level: {
    description: "Sets a gzip compression level of a response",
    example: "6",
    validation: [
      {
        pattern: /^[1-9]$/,
        message: "Must be a number between 1 and 9"
      }
    ],
    context: ["http", "server", "location"]
  },
  gzip_min_length: {
    description: "Sets the minimum length of a response that will be gzipped",
    example: "1000",
    validation: [
      {
        pattern: /^\d+$/,
        message: "Must be a positive number"
      }
    ],
    context: ["http", "server", "location"]
  },
  gzip_vary: {
    description: "Enables or disables inserting the Vary: Accept-Encoding response header field",
    example: "on",
    validation: [
      {
        pattern: /^(on|off)$/,
        message: "Must be 'on' or 'off'"
      }
    ],
    context: ["http", "server", "location"]
  },

  // Rate limiting
  limit_req_zone: {
    description: "Sets parameters for a shared memory zone that will keep states for various keys",
    example: "$binary_remote_addr zone=one:10m rate=1r/s",
    validation: [
      {
        pattern: /^\$\w+\s+zone=\w+:\d+[kmg]?\s+rate=\d+r\/[smh]$/,
        message: "Must be in format '$variable zone=name:size rate=rate'"
      }
    ],
    context: ["http"]
  },
  limit_req: {
    description: "Sets the shared memory zone and the maximum burst size of requests",
    example: "zone=one burst=5",
    validation: [
      {
        pattern: /^zone=\w+(\s+burst=\d+)?(\s+nodelay)?$/,
        message: "Must be in format 'zone=name' with optional burst and nodelay"
      }
    ],
    context: ["http", "server", "location"]
  },

  // Logging
  log_format: {
    description: "Specifies log format",
    example: "main '$remote_addr - $remote_user [$time_local] \"$request\"'",
    validation: [
      {
        pattern: /^\w+\s+.+$/,
        message: "Must be in format 'name format_string'"
      }
    ],
    context: ["http"]
  },

  // Rewrite
  rewrite: {
    description: "If the specified regular expression matches a request URI, URI is changed",
    example: "^/old-path/(.*)$ /new-path/$1 permanent",
    validation: [
      {
        pattern: /^.+\s+.+(\s+(last|break|redirect|permanent))?$/,
        message: "Must be in format 'regex replacement [flag]'"
      }
    ],
    context: ["server", "location"]
  },

  // Headers
  add_header: {
    description: "Adds the specified field to a response header",
    example: "X-Frame-Options SAMEORIGIN",
    validation: [
      {
        pattern: /^[\w\-]+\s+.+$/,
        message: "Must be in format 'header-name value'"
      }
    ],
    context: ["http", "server", "location"]
  },

  // Location matching
  location: {
    description: "Sets configuration depending on a request URI",
    example: "~ \\.php$ { ... }",
    validation: [
      {
        pattern: /^(=|~\*?|\\^~)?\s*[\w\/\.\-\$\^\*\+\?\[\]\\]+$/,
        message: "Must be a valid location pattern"
      }
    ],
    context: ["server", "location"]
  },

  // File serving
  alias: {
    description: "Defines a replacement for the specified location",
    example: "/data/www/",
    validation: [
      {
        pattern: /^\/[\w\-\/\.]*\/?$/,
        message: "Must be a valid absolute path"
      }
    ],
    context: ["location"]
  },
  expires: {
    description: "Enables or disables adding or modifying the Expires and Cache-Control response header fields",
    example: "30d or max",
    validation: [
      {
        pattern: /^(off|epoch|max|\d+[smhd]?)$/,
        message: "Must be 'off', 'epoch', 'max', or time value"
      }
    ],
    context: ["http", "server", "location"]
  },

  // Variables and conditionals
  set: {
    description: "Sets a value for the specified variable",
    example: "$var value",
    validation: [
      {
        pattern: /^\$\w+\s+.+$/,
        message: "Must be in format '$variable value'"
      }
    ],
    context: ["server", "location"]
  },
  if: {
    description: "The specified condition is evaluated",
    example: "($request_method = POST)",
    validation: [
      {
        pattern: /^\(.+\)$/,
        message: "Must be a condition in parentheses"
      }
    ],
    context: ["server", "location"]
  }
};

export class NginxValidator {
  validateDirective(name: string, value: string, context: string): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      errors: []
    };

    const directiveInfo = nginxDirectives[name];
    
    if (!directiveInfo) {
      result.isValid = false;
      result.errors.push(`Unknown directive: ${name}`);
      return result;
    }

    // Check if directive is valid in this context
    if (!directiveInfo.context.includes(context)) {
      result.isValid = false;
      result.errors.push(`Directive '${name}' is not valid in '${context}' context. Valid contexts: ${directiveInfo.context.join(', ')}`);
    }

    // Run validation rules
    for (const rule of directiveInfo.validation) {
      if (rule.pattern && !rule.pattern.test(value)) {
        result.isValid = false;
        result.errors.push(rule.message);
      }
      
      if (rule.validator && !rule.validator(value)) {
        result.isValid = false;
        result.errors.push(rule.message);
      }
    }

    return result;
  }

  validateConfig(config: string): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      errors: []
    };

    try {
      // Basic syntax validation
      const lines = config.split('\n');
      let braceCount = 0;
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (line === '' || line.startsWith('#')) continue;
        
        // Count braces
        braceCount += (line.match(/\{/g) || []).length;
        braceCount -= (line.match(/\}/g) || []).length;
        
        // Check for unterminated directives
        if (!line.includes('{') && !line.includes('}') && !line.endsWith(';')) {
          result.isValid = false;
          result.errors.push(`Line ${i + 1}: Directive must end with semicolon`);
        }
      }
      
      if (braceCount !== 0) {
        result.isValid = false;
        result.errors.push('Mismatched braces in configuration');
      }
      
    } catch (error) {
      result.isValid = false;
      result.errors.push(`Parse error: ${error}`);
    }

    return result;
  }

  getDirectiveHelp(name: string): DirectiveInfo | null {
    return nginxDirectives[name] || null;
  }

  getAllDirectives(): string[] {
    return Object.keys(nginxDirectives);
  }

  getDirectivesByContext(context: string): string[] {
    return Object.entries(nginxDirectives)
      .filter(([_, info]) => info.context.includes(context))
      .map(([name, _]) => name);
  }
}

export const nginxValidator = new NginxValidator();