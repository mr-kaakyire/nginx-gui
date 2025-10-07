import { useState, useEffect } from 'react';
import { Server, Globe, Layers, Plus, Trash2, Settings, Network } from 'lucide-react';
import { NginxConfigParser, StructuredNginxConfig } from '../utils/nginxParser';
import DirectiveInput from './DirectiveInput';
import SectionHeader from './SectionHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface StructuredConfigFormProps {
  config: string;
  onChange: (config: string) => void;
  disabled?: boolean;
}

export default function StructuredConfigForm({
  config,
  onChange,
  disabled = false
}: StructuredConfigFormProps) {
  const [structuredConfig, setStructuredConfig] = useState<StructuredNginxConfig>({
    main: {},
    http: {},
    servers: [],
    upstreams: []
  });

  // Parse config string to structured format
  useEffect(() => {
    try {
      const parser = new NginxConfigParser();
      const parsed = parser.parse(config);
      const structured = NginxConfigParser.toStructured(parsed);
      setStructuredConfig(structured);
    } catch (error) {
      console.error('Failed to parse config:', error);
    }
  }, [config]);

  // Convert structured config back to string and notify parent
  const updateConfig = (newStructured: StructuredNginxConfig) => {
    setStructuredConfig(newStructured);
    try {
      const configString = NginxConfigParser.fromStructured(newStructured);
      onChange(configString);
    } catch (error) {
      console.error('Failed to convert structured config:', error);
    }
  };

  // Update main context directive
  const updateMainDirective = (name: string, value: string) => {
    const newStructured = {
      ...structuredConfig,
      main: {
        ...structuredConfig.main,
        [name]: value || undefined
      }
    };
    updateConfig(newStructured);
  };

  // Update HTTP context directive
  const updateHttpDirective = (name: string, value: string) => {
    const newStructured = {
      ...structuredConfig,
      http: {
        ...structuredConfig.http,
        [name]: value || undefined
      }
    };
    updateConfig(newStructured);
  };

  // Add new server
  const addServer = () => {
    const newServer = {
      listen: '80',
      server_name: 'localhost',
      locations: []
    };
    const newStructured = {
      ...structuredConfig,
      servers: [...structuredConfig.servers, newServer]
    };
    updateConfig(newStructured);
  };

  // Update server directive
  const updateServerDirective = (serverIndex: number, name: string, value: string) => {
    const newServers = [...structuredConfig.servers];
    newServers[serverIndex] = {
      ...newServers[serverIndex],
      [name]: value || undefined
    };
    const newStructured = {
      ...structuredConfig,
      servers: newServers
    };
    updateConfig(newStructured);
  };

  // Remove server
  const removeServer = (serverIndex: number) => {
    const newServers = structuredConfig.servers.filter((_, index) => index !== serverIndex);
    const newStructured = {
      ...structuredConfig,
      servers: newServers
    };
    updateConfig(newStructured);
  };

  // Add location to server
  const addLocation = (serverIndex: number) => {
    const newServers = [...structuredConfig.servers];
    const server = newServers[serverIndex];
    if (!server.locations) {
      server.locations = [];
    }
    server.locations.push({
      path: '/',
      directives: {}
    });
    const newStructured = {
      ...structuredConfig,
      servers: newServers
    };
    updateConfig(newStructured);
  };

  // Update location directive
  const updateLocationDirective = (serverIndex: number, locationIndex: number, name: string, value: string) => {
    const newServers = [...structuredConfig.servers];
    const location = newServers[serverIndex].locations[locationIndex];
    if (value) {
      location.directives[name] = value;
    } else {
      delete location.directives[name];
    }
    const newStructured = {
      ...structuredConfig,
      servers: newServers
    };
    updateConfig(newStructured);
  };

  // Remove location
  const removeLocation = (serverIndex: number, locationIndex: number) => {
    const newServers = [...structuredConfig.servers];
    newServers[serverIndex].locations = newServers[serverIndex].locations.filter((_, index) => index !== locationIndex);
    const newStructured = {
      ...structuredConfig,
      servers: newServers
    };
    updateConfig(newStructured);
  };

  // Add new upstream
  const addUpstream = () => {
    const newUpstream = {
      name: 'backend',
      servers: [],
      directives: {}
    };
    const newStructured = {
      ...structuredConfig,
      upstreams: [...structuredConfig.upstreams, newUpstream]
    };
    updateConfig(newStructured);
  };

  // Update upstream name
  const updateUpstreamName = (upstreamIndex: number, name: string) => {
    const newUpstreams = [...structuredConfig.upstreams];
    newUpstreams[upstreamIndex].name = name;
    const newStructured = {
      ...structuredConfig,
      upstreams: newUpstreams
    };
    updateConfig(newStructured);
  };

  // Add server to upstream
  const addUpstreamServer = (upstreamIndex: number) => {
    const newUpstreams = [...structuredConfig.upstreams];
    newUpstreams[upstreamIndex].servers.push('127.0.0.1:8080');
    const newStructured = {
      ...structuredConfig,
      upstreams: newUpstreams
    };
    updateConfig(newStructured);
  };

  // Update upstream server
  const updateUpstreamServer = (upstreamIndex: number, serverIndex: number, value: string) => {
    const newUpstreams = [...structuredConfig.upstreams];
    newUpstreams[upstreamIndex].servers[serverIndex] = value;
    const newStructured = {
      ...structuredConfig,
      upstreams: newUpstreams
    };
    updateConfig(newStructured);
  };

  // Remove upstream server
  const removeUpstreamServer = (upstreamIndex: number, serverIndex: number) => {
    const newUpstreams = [...structuredConfig.upstreams];
    newUpstreams[upstreamIndex].servers = newUpstreams[upstreamIndex].servers.filter((_, index) => index !== serverIndex);
    const newStructured = {
      ...structuredConfig,
      upstreams: newUpstreams
    };
    updateConfig(newStructured);
  };

  // Remove upstream
  const removeUpstream = (upstreamIndex: number) => {
    const newUpstreams = structuredConfig.upstreams.filter((_, index) => index !== upstreamIndex);
    const newStructured = {
      ...structuredConfig,
      upstreams: newUpstreams
    };
    updateConfig(newStructured);
  };

  return (
    <div className="structured-config-form space-y-8">
      {/* Main Context Section */}
      <Card className="main-context-card bg-gray-900/50 border-gray-800">
        <CardHeader className="main-context-header">
          <SectionHeader
            icon={Settings}
            title="Main Context"
            description="Global nginx configuration directives"
          />
        </CardHeader>
        <CardContent className="main-context-content space-y-4">
          <div className="main-directives-grid grid grid-cols-1 md:grid-cols-2 gap-4">
            <DirectiveInput
              name="worker_processes"
              value={structuredConfig.main.worker_processes || ''}
              context="main"
              onChange={(value) => updateMainDirective('worker_processes', value)}
              placeholder="auto"
              disabled={disabled}
            />
            <DirectiveInput
              name="worker_connections"
              value={structuredConfig.main.worker_connections || ''}
              context="main"
              onChange={(value) => updateMainDirective('worker_connections', value)}
              placeholder="1024"
              disabled={disabled}
            />
            <DirectiveInput
              name="user"
              value={structuredConfig.main.user || ''}
              context="main"
              onChange={(value) => updateMainDirective('user', value)}
              placeholder="nginx"
              disabled={disabled}
            />
            <DirectiveInput
              name="pid"
              value={structuredConfig.main.pid || ''}
              context="main"
              onChange={(value) => updateMainDirective('pid', value)}
              placeholder="/var/run/nginx.pid"
              disabled={disabled}
            />
            <DirectiveInput
              name="error_log"
              value={structuredConfig.main.error_log || ''}
              context="main"
              onChange={(value) => updateMainDirective('error_log', value)}
              placeholder="/var/log/nginx/error.log"
              disabled={disabled}
            />
          </div>
        </CardContent>
      </Card>

      {/* HTTP Context Section */}
      <Card className="http-context-card bg-gray-900/50 border-gray-800">
        <CardHeader className="http-context-header">
          <SectionHeader
            icon={Globe}
            title="HTTP Context"
            description="HTTP-specific configuration directives"
          />
        </CardHeader>
        <CardContent className="http-context-content space-y-6">
          {/* Basic HTTP Directives */}
          <div className="basic-http-section">
            <h4 className="section-subtitle text-lg font-medium text-white mb-4">Basic Settings</h4>
            <div className="basic-directives-grid grid grid-cols-1 md:grid-cols-2 gap-4">
              <DirectiveInput
                name="include"
                value={structuredConfig.http.include || ''}
                context="http"
                onChange={(value) => updateHttpDirective('include', value)}
                placeholder="/etc/nginx/mime.types"
                disabled={disabled}
              />
              <DirectiveInput
                name="default_type"
                value={structuredConfig.http.default_type || ''}
                context="http"
                onChange={(value) => updateHttpDirective('default_type', value)}
                placeholder="application/octet-stream"
                disabled={disabled}
              />
              <DirectiveInput
                name="sendfile"
                value={structuredConfig.http.sendfile || ''}
                context="http"
                onChange={(value) => updateHttpDirective('sendfile', value)}
                placeholder="on"
                disabled={disabled}
              />
              <DirectiveInput
                name="keepalive_timeout"
                value={structuredConfig.http.keepalive_timeout || ''}
                context="http"
                onChange={(value) => updateHttpDirective('keepalive_timeout', value)}
                placeholder="65"
                disabled={disabled}
              />
              <DirectiveInput
                name="client_max_body_size"
                value={structuredConfig.http.client_max_body_size || ''}
                context="http"
                onChange={(value) => updateHttpDirective('client_max_body_size', value)}
                placeholder="1m"
                disabled={disabled}
              />
            </div>
          </div>

          <Separator className="separator bg-gray-700" />

          {/* Gzip Settings */}
          <div className="gzip-section">
            <h4 className="section-subtitle text-lg font-medium text-white mb-4">Gzip Compression</h4>
            <div className="gzip-directives-grid grid grid-cols-1 md:grid-cols-2 gap-4">
              <DirectiveInput
                name="gzip"
                value={structuredConfig.http.gzip || ''}
                context="http"
                onChange={(value) => updateHttpDirective('gzip', value)}
                placeholder="on"
                disabled={disabled}
              />
              <DirectiveInput
                name="gzip_vary"
                value={structuredConfig.http.gzip_vary || ''}
                context="http"
                onChange={(value) => updateHttpDirective('gzip_vary', value)}
                placeholder="on"
                disabled={disabled}
              />
              <DirectiveInput
                name="gzip_comp_level"
                value={structuredConfig.http.gzip_comp_level || ''}
                context="http"
                onChange={(value) => updateHttpDirective('gzip_comp_level', value)}
                placeholder="6"
                disabled={disabled}
              />
              <DirectiveInput
                name="gzip_types"
                value={structuredConfig.http.gzip_types || ''}
                context="http"
                onChange={(value) => updateHttpDirective('gzip_types', value)}
                placeholder="text/plain text/css application/json"
                disabled={disabled}
              />
            </div>
          </div>

          <Separator className="separator bg-gray-700" />

          {/* SSL Settings */}
          <div className="ssl-section">
            <h4 className="section-subtitle text-lg font-medium text-white mb-4">SSL/TLS Settings</h4>
            <div className="ssl-directives-grid grid grid-cols-1 md:grid-cols-2 gap-4">
              <DirectiveInput
                name="ssl_protocols"
                value={structuredConfig.http.ssl_protocols || ''}
                context="http"
                onChange={(value) => updateHttpDirective('ssl_protocols', value)}
                placeholder="TLSv1.2 TLSv1.3"
                disabled={disabled}
              />
              <DirectiveInput
                name="ssl_ciphers"
                value={structuredConfig.http.ssl_ciphers || ''}
                context="http"
                onChange={(value) => updateHttpDirective('ssl_ciphers', value)}
                placeholder="HIGH:!aNULL:!MD5"
                disabled={disabled}
              />
              <DirectiveInput
                name="ssl_session_cache"
                value={structuredConfig.http.ssl_session_cache || ''}
                context="http"
                onChange={(value) => updateHttpDirective('ssl_session_cache', value)}
                placeholder="shared:SSL:10m"
                disabled={disabled}
              />
              <DirectiveInput
                name="ssl_session_timeout"
                value={structuredConfig.http.ssl_session_timeout || ''}
                context="http"
                onChange={(value) => updateHttpDirective('ssl_session_timeout', value)}
                placeholder="5m"
                disabled={disabled}
              />
            </div>
          </div>

          <Separator className="separator bg-gray-700" />

          {/* Proxy Settings */}
          <div className="proxy-section">
            <h4 className="section-subtitle text-lg font-medium text-white mb-4">Proxy Settings</h4>
            <div className="proxy-directives-grid grid grid-cols-1 md:grid-cols-2 gap-4">
              <DirectiveInput
                name="proxy_buffer_size"
                value={structuredConfig.http.proxy_buffer_size || ''}
                context="http"
                onChange={(value) => updateHttpDirective('proxy_buffer_size', value)}
                placeholder="4k"
                disabled={disabled}
              />
              <DirectiveInput
                name="proxy_buffers"
                value={structuredConfig.http.proxy_buffers || ''}
                context="http"
                onChange={(value) => updateHttpDirective('proxy_buffers', value)}
                placeholder="8 4k"
                disabled={disabled}
              />
              <DirectiveInput
                name="proxy_connect_timeout"
                value={structuredConfig.http.proxy_connect_timeout || ''}
                context="http"
                onChange={(value) => updateHttpDirective('proxy_connect_timeout', value)}
                placeholder="60s"
                disabled={disabled}
              />
              <DirectiveInput
                name="proxy_read_timeout"
                value={structuredConfig.http.proxy_read_timeout || ''}
                context="http"
                onChange={(value) => updateHttpDirective('proxy_read_timeout', value)}
                placeholder="60s"
                disabled={disabled}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Servers Section */}
      <Card className="servers-section-card bg-gray-900/50 border-gray-800">
        <CardHeader className="servers-section-header">
          <div className="servers-header-content flex justify-between items-center">
            <SectionHeader
              icon={Server}
              title="Server Blocks"
              description="Virtual server configurations"
            />
            <Button
              onClick={addServer}
              disabled={disabled}
              className="add-server-button bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="add-icon h-4 w-4 mr-2" />
              Add Server
            </Button>
          </div>
        </CardHeader>
        <CardContent className="servers-section-content space-y-6">
          {structuredConfig.servers.length === 0 ? (
            <div className="empty-servers-state text-center py-12 bg-gray-800/50 rounded-lg border border-gray-700">
              <Server className="empty-state-icon w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="empty-state-text text-gray-400">No server blocks configured. Add a server to get started.</p>
            </div>
          ) : (
            structuredConfig.servers.map((server, serverIndex) => (
              <Card key={serverIndex} className="server-card bg-gray-800/50 border-gray-700">
                <CardHeader className="server-card-header">
                  <div className="server-header-content flex justify-between items-center">
                    <CardTitle className="server-title text-white">Server {serverIndex + 1}</CardTitle>
                    <Button
                      onClick={() => removeServer(serverIndex)}
                      disabled={disabled}
                      variant="destructive"
                      size="sm"
                      className="remove-server-button"
                    >
                      <Trash2 className="remove-icon h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="server-card-content space-y-4">
                  {/* Server Directives */}
                  <div className="server-directives-grid grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DirectiveInput
                      name="listen"
                      value={server.listen || ''}
                      context="server"
                      onChange={(value) => updateServerDirective(serverIndex, 'listen', value)}
                      placeholder="80"
                      disabled={disabled}
                    />
                    <DirectiveInput
                      name="server_name"
                      value={server.server_name || ''}
                      context="server"
                      onChange={(value) => updateServerDirective(serverIndex, 'server_name', value)}
                      placeholder="localhost"
                      disabled={disabled}
                    />
                    <DirectiveInput
                      name="root"
                      value={server.root || ''}
                      context="server"
                      onChange={(value) => updateServerDirective(serverIndex, 'root', value)}
                      placeholder="/var/www/html"
                      disabled={disabled}
                    />
                    <DirectiveInput
                      name="index"
                      value={server.index || ''}
                      context="server"
                      onChange={(value) => updateServerDirective(serverIndex, 'index', value)}
                      placeholder="index.html index.htm"
                      disabled={disabled}
                    />
                  </div>

                  {/* Locations */}
                  <div className="locations-section">
                    <div className="locations-header flex justify-between items-center mb-4">
                      <h5 className="locations-title text-md font-medium text-white">Locations</h5>
                      <Button
                        onClick={() => addLocation(serverIndex)}
                        disabled={disabled}
                        size="sm"
                        className="add-location-button bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Plus className="add-icon h-4 w-4 mr-1" />
                        Add Location
                      </Button>
                    </div>
                    
                    {server.locations && server.locations.length > 0 ? (
                      <div className="locations-list space-y-3">
                        {server.locations.map((location, locationIndex) => (
                          <div key={locationIndex} className="location-item bg-gray-700/50 rounded-lg p-4 border border-gray-600">
                            <div className="location-header flex justify-between items-center mb-3">
                              <input
                                type="text"
                                value={location.path}
                                onChange={(e) => {
                                  const newServers = [...structuredConfig.servers];
                                  newServers[serverIndex].locations[locationIndex].path = e.target.value;
                                  const newStructured = { ...structuredConfig, servers: newServers };
                                  updateConfig(newStructured);
                                }}
                                placeholder="/"
                                disabled={disabled}
                                className="location-path-input bg-gray-800 border border-gray-600 rounded px-3 py-1 text-white text-sm"
                              />
                              <Button
                                onClick={() => removeLocation(serverIndex, locationIndex)}
                                disabled={disabled}
                                variant="destructive"
                                size="sm"
                                className="remove-location-button"
                              >
                                <Trash2 className="remove-icon h-3 w-3" />
                              </Button>
                            </div>
                            <div className="location-directives-grid grid grid-cols-1 md:grid-cols-2 gap-3">
                              <DirectiveInput
                                name="try_files"
                                value={location.directives.try_files || ''}
                                context="location"
                                onChange={(value) => updateLocationDirective(serverIndex, locationIndex, 'try_files', value)}
                                placeholder="$uri $uri/ =404"
                                disabled={disabled}
                              />
                              <DirectiveInput
                                name="proxy_pass"
                                value={location.directives.proxy_pass || ''}
                                context="location"
                                onChange={(value) => updateLocationDirective(serverIndex, locationIndex, 'proxy_pass', value)}
                                placeholder="http://backend"
                                disabled={disabled}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-locations-state text-center py-6 bg-gray-700/30 rounded-lg border border-gray-600">
                        <p className="empty-state-text text-gray-400 text-sm">No locations configured for this server.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>

      {/* Upstreams Section */}
      <Card className="upstreams-section-card bg-gray-900/50 border-gray-800">
        <CardHeader className="upstreams-section-header">
          <div className="upstreams-header-content flex justify-between items-center">
            <SectionHeader
              icon={Network}
              title="Upstream Blocks"
              description="Load balancing and upstream server configurations"
            />
            <Button
              onClick={addUpstream}
              disabled={disabled}
              className="add-upstream-button bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Plus className="add-icon h-4 w-4 mr-2" />
              Add Upstream
            </Button>
          </div>
        </CardHeader>
        <CardContent className="upstreams-section-content space-y-6">
          {structuredConfig.upstreams.length === 0 ? (
            <div className="empty-upstreams-state text-center py-12 bg-gray-800/50 rounded-lg border border-gray-700">
              <Layers className="empty-state-icon w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="empty-state-text text-gray-400">No upstreams configured. Add an upstream for load balancing.</p>
            </div>
          ) : (
            structuredConfig.upstreams.map((upstream, upstreamIndex) => (
              <Card key={upstreamIndex} className="upstream-card bg-gray-800/50 border-gray-700">
                <CardHeader className="upstream-card-header">
                  <div className="upstream-header-content flex justify-between items-center">
                    <input
                      type="text"
                      value={upstream.name}
                      onChange={(e) => updateUpstreamName(upstreamIndex, e.target.value)}
                      placeholder="upstream_name"
                      disabled={disabled}
                      className="upstream-name-input bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white font-medium"
                    />
                    <Button
                      onClick={() => removeUpstream(upstreamIndex)}
                      disabled={disabled}
                      variant="destructive"
                      size="sm"
                      className="remove-upstream-button"
                    >
                      <Trash2 className="remove-icon h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="upstream-card-content space-y-4">
                  <div className="upstream-servers-section">
                    <div className="upstream-servers-header flex justify-between items-center mb-4">
                      <h5 className="upstream-servers-title text-md font-medium text-white">Servers</h5>
                      <Button
                        onClick={() => addUpstreamServer(upstreamIndex)}
                        disabled={disabled}
                        size="sm"
                        className="add-upstream-server-button bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Plus className="add-icon h-4 w-4 mr-1" />
                        Add Server
                      </Button>
                    </div>
                    
                    {upstream.servers.length > 0 ? (
                      <div className="upstream-servers-list space-y-2">
                        {upstream.servers.map((server, serverIndex) => (
                          <div key={serverIndex} className="upstream-server-item flex gap-2">
                            <input
                              type="text"
                              value={server}
                              onChange={(e) => updateUpstreamServer(upstreamIndex, serverIndex, e.target.value)}
                              placeholder="127.0.0.1:8080"
                              disabled={disabled}
                              className="upstream-server-input flex-1 bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white text-sm"
                            />
                            <Button
                              onClick={() => removeUpstreamServer(upstreamIndex, serverIndex)}
                              disabled={disabled}
                              variant="destructive"
                              size="sm"
                              className="remove-upstream-server-button"
                            >
                              <Trash2 className="remove-icon h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-servers-state text-center py-6 bg-gray-700/30 rounded-lg border border-gray-600">
                        <p className="empty-state-text text-gray-400 text-sm">No servers configured for this upstream.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}