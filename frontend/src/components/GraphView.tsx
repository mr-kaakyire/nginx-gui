import React, { useCallback, useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  Panel,
  NodeTypes,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Server, Globe, Settings, Network, MapPin, Shield } from 'lucide-react';
import { NginxConfigParser } from '../utils/nginxParser';

// Custom node components
const MainContextNode = ({ data }: { data: any }) => (
  <div className="bg-gray-800 border-2 border-blue-500 rounded-lg p-4 min-w-[200px] shadow-lg">
    <div className="flex items-center space-x-2 mb-2">
      <Settings className="h-5 w-5 text-blue-400" />
      <h3 className="text-white font-semibold">Main Context</h3>
    </div>
    <div className="text-sm text-gray-300 space-y-1">
      {data.directives && Object.entries(data.directives).map(([key, value]: [string, any]) => (
        <div key={key} className="flex justify-between">
          <span className="text-gray-400">{key}:</span>
          <span className="text-white">{value || 'default'}</span>
        </div>
      ))}
    </div>
  </div>
);

const HttpContextNode = ({ data }: { data: any }) => (
  <div className="bg-gray-800 border-2 border-green-500 rounded-lg p-4 min-w-[200px] shadow-lg">
    <div className="flex items-center space-x-2 mb-2">
      <Globe className="h-5 w-5 text-green-400" />
      <h3 className="text-white font-semibold">HTTP Context</h3>
    </div>
    <div className="text-sm text-gray-300 space-y-1">
      {data.directives && Object.entries(data.directives).slice(0, 4).map(([key, value]: [string, any]) => (
        <div key={key} className="flex justify-between">
          <span className="text-gray-400">{key}:</span>
          <span className="text-white">{value || 'default'}</span>
        </div>
      ))}
      {data.directives && Object.keys(data.directives).length > 4 && (
        <div className="text-gray-500 text-xs">+{Object.keys(data.directives).length - 4} more...</div>
      )}
    </div>
  </div>
);

const ServerNode = ({ data }: { data: any }) => (
  <div className="bg-gray-800 border-2 border-purple-500 rounded-lg p-4 min-w-[200px] shadow-lg">
    <div className="flex items-center space-x-2 mb-2">
      <Server className="h-5 w-5 text-purple-400" />
      <h3 className="text-white font-semibold">Server Block</h3>
    </div>
    <div className="text-sm text-gray-300 space-y-1">
      <div className="flex justify-between">
        <span className="text-gray-400">listen:</span>
        <span className="text-white">{data.listen || '80'}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-400">server_name:</span>
        <span className="text-white">{data.server_name || '_'}</span>
      </div>
      {data.locations && (
        <div className="text-gray-500 text-xs mt-2">
          {data.locations.length} location{data.locations.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  </div>
);

const LocationNode = ({ data }: { data: any }) => (
  <div className="bg-gray-800 border-2 border-yellow-500 rounded-lg p-3 min-w-[150px] shadow-lg">
    <div className="flex items-center space-x-2 mb-2">
      <MapPin className="h-4 w-4 text-yellow-400" />
      <h4 className="text-white font-medium text-sm">Location</h4>
    </div>
    <div className="text-sm text-gray-300">
      <div className="text-yellow-400 font-mono">{data.path || '/'}</div>
      {data.directives && Object.keys(data.directives).length > 0 && (
        <div className="text-gray-500 text-xs mt-1">
          {Object.keys(data.directives).length} directive{Object.keys(data.directives).length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  </div>
);

const UpstreamNode = ({ data }: { data: any }) => (
  <div className="bg-gray-800 border-2 border-orange-500 rounded-lg p-4 min-w-[200px] shadow-lg">
    <div className="flex items-center space-x-2 mb-2">
      <Network className="h-5 w-5 text-orange-400" />
      <h3 className="text-white font-semibold">Upstream</h3>
    </div>
    <div className="text-sm text-gray-300 space-y-1">
      <div className="text-orange-400 font-mono">{data.name}</div>
      {data.servers && (
        <div className="text-gray-500 text-xs">
          {data.servers.length} server{data.servers.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  </div>
);

// Define custom node types
const nodeTypes: NodeTypes = {
  mainContext: MainContextNode,
  httpContext: HttpContextNode,
  server: ServerNode,
  location: LocationNode,
  upstream: UpstreamNode,
};

interface GraphViewProps {
  config: string;
  disabled?: boolean;
}

export default function GraphView({ config, disabled = false }: GraphViewProps) {
  // Parse the configuration and create nodes/edges
  const { initialNodes, initialEdges } = useMemo(() => {
    try {
      const parser = new NginxConfigParser();
      const parsed = parser.parse(config);
      const structured = NginxConfigParser.toStructured(parsed);

      const nodes: Node[] = [];
      const edges: Edge[] = [];
      let nodeId = 0;

      // Main context node
      if (structured.main && Object.keys(structured.main).length > 0) {
        nodes.push({
          id: 'main',
          type: 'mainContext',
          position: { x: 250, y: 50 },
          data: { directives: structured.main },
        });
        nodeId++;
      }

      // HTTP context node
      if (structured.http && Object.keys(structured.http).length > 0) {
        nodes.push({
          id: 'http',
          type: 'httpContext',
          position: { x: 250, y: 200 },
          data: { directives: structured.http },
        });
        
        // Connect main to http if main exists
        if (nodes.find(n => n.id === 'main')) {
          edges.push({
            id: 'main-http',
            source: 'main',
            target: 'http',
            type: 'smoothstep',
            markerEnd: { type: MarkerType.ArrowClosed },
            style: { stroke: '#3b82f6' },
          });
        }
        nodeId++;
      }

      // Upstream nodes
      if (structured.upstreams && structured.upstreams.length > 0) {
        structured.upstreams.forEach((upstream: any, index: number) => {
          const upstreamId = `upstream-${index}`;
          nodes.push({
            id: upstreamId,
            type: 'upstream',
            position: { x: 50 + (index * 250), y: 350 },
            data: { name: upstream.name, servers: upstream.servers },
          });

          // Connect http to upstream if http exists
          if (nodes.find(n => n.id === 'http')) {
            edges.push({
              id: `http-${upstreamId}`,
              source: 'http',
              target: upstreamId,
              type: 'smoothstep',
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { stroke: '#10b981' },
            });
          }
        });
      }

      // Server nodes and their locations
      if (structured.servers && structured.servers.length > 0) {
        structured.servers.forEach((server: any, serverIndex: number) => {
          const serverId = `server-${serverIndex}`;
          nodes.push({
            id: serverId,
            type: 'server',
            position: { x: 100 + (serverIndex * 300), y: 500 },
            data: { 
              listen: server.listen,
              server_name: server.server_name,
              locations: server.locations 
            },
          });

          // Connect http to server if http exists
          if (nodes.find(n => n.id === 'http')) {
            edges.push({
              id: `http-${serverId}`,
              source: 'http',
              target: serverId,
              type: 'smoothstep',
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { stroke: '#8b5cf6' },
            });
          }

          // Location nodes
          if (server.locations && server.locations.length > 0) {
            server.locations.forEach((location: any, locationIndex: number) => {
              const locationId = `location-${serverIndex}-${locationIndex}`;
              nodes.push({
                id: locationId,
                type: 'location',
                position: { 
                  x: 50 + (serverIndex * 300) + (locationIndex * 180), 
                  y: 700 
                },
                data: { 
                  path: location.path,
                  directives: location 
                },
              });

              // Connect server to location
              edges.push({
                id: `${serverId}-${locationId}`,
                source: serverId,
                target: locationId,
                type: 'smoothstep',
                markerEnd: { type: MarkerType.ArrowClosed },
                style: { stroke: '#eab308' },
              });
            });
          }
        });
      }

      return { initialNodes: nodes, initialEdges: edges };
    } catch (error) {
      console.error('Failed to parse config for graph view:', error);
      return { 
        initialNodes: [{
          id: 'error',
          type: 'default',
          position: { x: 250, y: 250 },
          data: { label: 'Error parsing configuration' },
        }], 
        initialEdges: [] 
      };
    }
  }, [config]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div className="graph-view h-full w-full bg-gray-900 rounded-lg overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        className="bg-gray-900"
        defaultEdgeOptions={{
          type: 'smoothstep',
          markerEnd: { type: MarkerType.ArrowClosed },
        }}
      >
        <Controls className="bg-gray-800 border-gray-700" />
        <MiniMap 
          className="bg-gray-800 border-gray-700"
          nodeColor={(node) => {
            switch (node.type) {
              case 'mainContext': return '#3b82f6';
              case 'httpContext': return '#10b981';
              case 'server': return '#8b5cf6';
              case 'location': return '#eab308';
              case 'upstream': return '#f97316';
              default: return '#6b7280';
            }
          }}
        />
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={20} 
          size={1} 
          color="#374151"
        />
        <Panel position="top-left" className="bg-gray-800 border border-gray-700 rounded-lg p-3">
          <div className="text-white text-sm font-medium mb-2">Nginx Configuration Graph</div>
          <div className="space-y-1 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span className="text-gray-300">Main Context</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span className="text-gray-300">HTTP Context</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-purple-500 rounded"></div>
              <span className="text-gray-300">Server Block</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded"></div>
              <span className="text-gray-300">Location</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-orange-500 rounded"></div>
              <span className="text-gray-300">Upstream</span>
            </div>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
}