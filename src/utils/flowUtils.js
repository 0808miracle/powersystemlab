// Pure utility functions for node and edge updates without depending on @xyflow/react at module load time

export function applyNodeChanges(changes, nodes) {
  if (!changes || !changes.length) return nodes;
  const result = [...nodes];
  for (const change of changes) {
    if (change.type === 'position' && change.position) {
      const idx = result.findIndex((n) => n.id === change.id);
      if (idx !== -1) {
        result[idx] = {
          ...result[idx],
          position: change.position,
          ...(change.dragging !== undefined ? { dragging: change.dragging } : {})
        };
      }
    } else if (change.type === 'select') {
      const idx = result.findIndex((n) => n.id === change.id);
      if (idx !== -1) {
        result[idx] = {
          ...result[idx],
          selected: change.selected
        };
      }
    } else if (change.type === 'remove') {
      const idx = result.findIndex((n) => n.id === change.id);
      if (idx !== -1) {
        result.splice(idx, 1);
      }
    }
  }
  return result;
}

export function applyEdgeChanges(changes, edges) {
  if (!changes || !changes.length) return edges;
  const result = [...edges];
  for (const change of changes) {
    if (change.type === 'select') {
      const idx = result.findIndex((e) => e.id === change.id);
      if (idx !== -1) {
        result[idx] = {
          ...result[idx],
          selected: change.selected
        };
      }
    } else if (change.type === 'remove') {
      const idx = result.findIndex((e) => e.id === change.id);
      if (idx !== -1) {
        result.splice(idx, 1);
      }
    }
  }
  return result;
}
