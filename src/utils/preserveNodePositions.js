/**
 * Merges newly built SLD nodes with existing ReactFlow node positions
 * so user-dragged layouts are preserved across parameter updates and fault events.
 */
export function preserveNodePositions(existingNodes, nextNodes) {
  if (!Array.isArray(existingNodes) || existingNodes.length === 0) {
    return nextNodes;
  }
  const posById = new Map();
  for (const n of existingNodes) {
    if (n && n.id && n.position) {
      posById.set(n.id, n.position);
    }
  }
  return nextNodes.map((n) => {
    const savedPos = posById.get(n.id);
    return savedPos ? { ...n, position: savedPos } : n;
  });
}
