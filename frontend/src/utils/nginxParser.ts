export interface NginxDirective {
  name: string;
  value: string;
  context: string;
  line?: number;
}

export interface NginxBlock {
  type: string;
  name?: string;
  directives: NginxDirective[];
  blocks: NginxBlock[];
  line?: number;
}

export interface ParsedNginxConfig {
  directives: NginxDirective[];
  blocks: NginxBlock[];
}

export interface StructuredNginxConfig {
  main: {
    worker_processes?: string;
    worker_connections?: string;
    error_log?: string;
    access_log?: string;
    pid?: string;
    user?: string;
    worker_rlimit_nofile?: string;
    worker_priority?: string;
  };
  http: {
    include?: string;
    default_type?: string;
    sendfile?: string;
    tcp_nopush?: string;
    tcp_nodelay?: string;
    keepalive_timeout?: string;
    types_hash_max_size?: string;
    client_max_body_size?: string;
    gzip?: string;
    gzip_vary?: string;
    gzip_proxied?: string;
    gzip_comp_level?: string;
    gzip_types?: string;
    gzip_min_length?: string;
    // SSL/TLS directives
    ssl_protocols?: string;
    ssl_ciphers?: string;
    ssl_prefer_server_ciphers?: string;
    ssl_session_cache?: string;
    ssl_session_timeout?: string;
    ssl_stapling?: string;
    ssl_stapling_verify?: string;
    ssl_trusted_certificate?: string;
    // Proxy directives
    proxy_buffering?: string;
    proxy_buffer_size?: string;
    proxy_buffers?: string;
    proxy_busy_buffers_size?: string;
    proxy_connect_timeout?: string;
    proxy_send_timeout?: string;
    proxy_read_timeout?: string;
    proxy_set_header?: string;
    // Security directives
    server_tokens?: string;
    limit_req_zone?: string;
    limit_conn_zone?: string;
    add_header?: string;
    real_ip_header?: string;
    set_real_ip_from?: string;
    // Performance directives
    open_file_cache?: string;
    open_file_cache_valid?: string;
    open_file_cache_min_uses?: string;
    // Logging directives
    log_format?: string;
  };
  servers: Array<{
    listen?: string;
    server_name?: string;
    root?: string;
    index?: string;
    error_page?: string;
    access_log?: string;
    error_log?: string;
    locations: Array<{
      path: string;
      directives: Record<string, string>;
    }>;
  }>;
  upstreams: Array<{
    name: string;
    servers: string[];
    directives: Record<string, string>;
  }>;
}

export class NginxConfigParser {
  private lines: string[] = [];
  private currentLine = 0;

  parse(config: string): ParsedNginxConfig {
    this.lines = config.split('\n').map(line => line.trim());
    this.currentLine = 0;

    const result: ParsedNginxConfig = {
      directives: [],
      blocks: []
    };

    while (this.currentLine < this.lines.length) {
      const line = this.lines[this.currentLine];
      
      if (this.isComment(line) || this.isEmpty(line)) {
        this.currentLine++;
        continue;
      }

      if (this.isBlockStart(line)) {
        const block = this.parseBlock();
        if (block) {
          result.blocks.push(block);
        }
      } else if (this.isDirective(line)) {
        const directive = this.parseDirective(line, 'main');
        if (directive) {
          result.directives.push(directive);
        }
        this.currentLine++;
      } else {
        this.currentLine++;
      }
    }

    return result;
  }

  static toStructured(config: ParsedNginxConfig): StructuredNginxConfig {
    const structured: StructuredNginxConfig = {
      main: {},
      http: {},
      servers: [],
      upstreams: []
    };

    // Process main context directives
    config.directives.forEach((directive: NginxDirective) => {
      (structured.main as any)[directive.name] = directive.value;
    });

    // Process blocks
    config.blocks.forEach((block: NginxBlock) => {
      if (block.type === 'http') {
        // Process HTTP directives
        block.directives.forEach((directive: NginxDirective) => {
          (structured.http as any)[directive.name] = directive.value;
        });

        // Process nested blocks within HTTP
        block.blocks.forEach((nestedBlock: NginxBlock) => {
          if (nestedBlock.type === 'server') {
            const server: any = {};
            
            nestedBlock.directives.forEach((directive: NginxDirective) => {
              server[directive.name] = directive.value;
            });

            server.locations = [];
            nestedBlock.blocks.forEach((locationBlock: NginxBlock) => {
              if (locationBlock.type === 'location') {
                const locationPath = locationBlock.name || '/';
                const location = {
                  path: locationPath,
                  directives: {} as Record<string, string>
                };

                locationBlock.directives.forEach((directive: NginxDirective) => {
                  location.directives[directive.name] = directive.value;
                });

                server.locations.push(location);
              }
            });

            structured.servers.push(server);
          } else if (nestedBlock.type === 'upstream') {
            const upstreamName = nestedBlock.name || '';
            const upstream = {
              name: upstreamName,
              servers: [] as string[],
              directives: {} as Record<string, string>
            };

            nestedBlock.directives.forEach((directive: NginxDirective) => {
              if (directive.name === 'server') {
                upstream.servers.push(directive.value);
              } else {
                upstream.directives[directive.name] = directive.value;
              }
            });

            structured.upstreams.push(upstream);
          }
        });
      }
    });

    return structured;
  }

  static fromStructured(structured: StructuredNginxConfig): string {
    const lines: string[] = [];

    // Add main context directives
    Object.entries(structured.main).forEach(([name, value]) => {
      if (value) {
        lines.push(`${name} ${value};`);
      }
    });

    // Add events block if worker_connections is set
    if (structured.main.worker_connections) {
      lines.push('');
      lines.push('events {');
      lines.push(`    worker_connections ${structured.main.worker_connections};`);
      lines.push('}');
    }

    // Add HTTP block
    if (Object.keys(structured.http).length > 0 || structured.servers.length > 0 || structured.upstreams.length > 0) {
      lines.push('');
      lines.push('http {');

      // Add HTTP directives
      Object.entries(structured.http).forEach(([name, value]) => {
        if (value) {
          lines.push(`    ${name} ${value};`);
        }
      });

      // Add upstreams
      structured.upstreams.forEach(upstream => {
        lines.push('');
        lines.push(`    upstream ${upstream.name} {`);
        upstream.servers.forEach(server => {
          lines.push(`        server ${server};`);
        });
        Object.entries(upstream.directives).forEach(([name, value]) => {
          if (value) {
            lines.push(`        ${name} ${value};`);
          }
        });
        lines.push('    }');
      });

      // Add servers
      structured.servers.forEach(server => {
        lines.push('');
        lines.push('    server {');
        
        // Add server directives
        Object.entries(server).forEach(([name, value]) => {
          if (name !== 'locations' && value) {
            lines.push(`        ${name} ${value};`);
          }
        });

        // Add locations
        if (server.locations && server.locations.length > 0) {
          server.locations.forEach((location: any) => {
            lines.push('');
            lines.push(`        location ${location.path} {`);
            Object.entries(location.directives).forEach(([name, value]) => {
              if (value) {
                lines.push(`            ${name} ${value};`);
              }
            });
            lines.push('        }');
          });
        }

        lines.push('    }');
      });

      lines.push('}');
    }

    return lines.join('\n');
  }

  fromStructured(structured: StructuredNginxConfig): string {
    let config = '';

    // Main context directives
    Object.entries(structured.main).forEach(([key, value]) => {
      if (value) {
        config += `${key} ${value};\n`;
      }
    });

    if (Object.keys(structured.main).length > 0) {
      config += '\n';
    }

    // Events block (simplified)
    if (structured.main.worker_connections) {
      config += 'events {\n';
      config += `    worker_connections ${structured.main.worker_connections};\n`;
      config += '}\n\n';
    }

    // HTTP block
    config += 'http {\n';
    
    // HTTP directives
    Object.entries(structured.http).forEach(([key, value]) => {
      if (value) {
        config += `    ${key} ${value};\n`;
      }
    });

    if (Object.keys(structured.http).length > 0) {
      config += '\n';
    }

    // Upstreams
    structured.upstreams.forEach(upstream => {
      config += `    upstream ${upstream.name} {\n`;
      upstream.servers.forEach(server => {
        config += `        server ${server};\n`;
      });
      Object.entries(upstream.directives).forEach(([key, value]) => {
        config += `        ${key} ${value};\n`;
      });
      config += '    }\n\n';
    });

    // Servers
    structured.servers.forEach(server => {
      config += '    server {\n';
      
      Object.entries(server).forEach(([key, value]) => {
        if (key !== 'locations' && value) {
          config += `        ${key} ${value};\n`;
        }
      });

      if (server.locations.length > 0) {
        config += '\n';
      }

      server.locations.forEach(location => {
        config += `        location ${location.path} {\n`;
        Object.entries(location.directives).forEach(([key, value]) => {
          config += `            ${key} ${value};\n`;
        });
        config += '        }\n';
      });

      config += '    }\n';
    });

    config += '}\n';

    return config;
  }

  private isComment(line: string): boolean {
    return line.startsWith('#');
  }

  private isEmpty(line: string): boolean {
    return line.length === 0;
  }

  private isBlockStart(line: string): boolean {
    return line.includes('{') && !line.endsWith(';');
  }

  private isDirective(line: string): boolean {
    return line.endsWith(';');
  }

  private parseBlock(): NginxBlock | null {
    const line = this.lines[this.currentLine];
    const blockMatch = line.match(/^(\w+)(?:\s+([^{]+))?\s*\{/);
    
    if (!blockMatch) {
      this.currentLine++;
      return null;
    }

    const block: NginxBlock = {
      type: blockMatch[1],
      name: blockMatch[2]?.trim(),
      directives: [],
      blocks: [],
      line: this.currentLine
    };

    this.currentLine++; // Move past the opening brace

    while (this.currentLine < this.lines.length) {
      const currentLine = this.lines[this.currentLine];
      
      if (currentLine === '}') {
        this.currentLine++;
        break;
      }

      if (this.isComment(currentLine) || this.isEmpty(currentLine)) {
        this.currentLine++;
        continue;
      }

      if (this.isBlockStart(currentLine)) {
        const nestedBlock = this.parseBlock();
        if (nestedBlock) {
          block.blocks.push(nestedBlock);
        }
      } else if (this.isDirective(currentLine)) {
        const directive = this.parseDirective(currentLine, block.type);
        if (directive) {
          block.directives.push(directive);
        }
        this.currentLine++;
      } else {
        this.currentLine++;
      }
    }

    return block;
  }

  private parseDirective(line: string, context: string): NginxDirective | null {
    const directiveMatch = line.match(/^(\w+)\s+(.+);$/);
    
    if (!directiveMatch) {
      return null;
    }

    return {
      name: directiveMatch[1],
      value: directiveMatch[2].trim(),
      context,
      line: this.currentLine
    };
  }
}

export const nginxParser = new NginxConfigParser();