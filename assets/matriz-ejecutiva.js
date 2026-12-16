(() => {
  const fields = {
    'ID de la tarea':'projectId',
    'Nombre de la tarea':'name',
    Estado:'status',
    Responsable:'owner',
    'Subdirección o gerencia a cargo':'dependency',
    'Estado actual':'current',
    'Meta a 31 de diciembre de 2026':'goal',
    'Riesgo o bloqueo':'risk'
  };
  const normalize = value => String(value ?? '').trim();

  function findHeader(matrix){
    return matrix.findIndex(row => row.some(cell => normalize(cell) === 'ID de la tarea'));
  }

  function merge(matrix, projects, requireComplete = false){
    const headerIndex = findHeader(matrix);
    if(headerIndex < 0) throw new Error('No se encontró el encabezado de la matriz ejecutiva.');
    const headers = matrix[headerIndex].map(normalize);
    const columns = Object.entries(fields).map(([header,key]) => {
      const index = headers.indexOf(header);
      if(index < 0) throw new Error(`Falta la columna «${header}».`);
      return [key,index];
    });
    const previous = new Map(projects.map(project => [project.projectId,project]));
    const changes = new Map();
    for(const row of matrix.slice(headerIndex+1)){
      const update = Object.fromEntries(columns.map(([key,index]) => [key,normalize(row[index])]));
      if(!Object.values(update).some(Boolean))continue;
      const id = update.projectId.toUpperCase();
      if(!previous.has(id))throw new Error(`La tarea «${id || update.name}» no existe en el aplicativo.`);
      if(changes.has(id))throw new Error(`El ID ${id} está repetido en la matriz.`);
      if(!update.name || !update.status)throw new Error(`Falta el nombre o el estado de ${id}.`);
      changes.set(id,{...previous.get(id),...update,projectId:id});
    }
    if(!changes.size)throw new Error('La matriz ejecutiva no contiene actividades.');
    if(requireComplete && changes.size !== projects.length){
      const missing = projects.filter(project=>!changes.has(project.projectId)).map(project=>project.projectId);
      throw new Error(`Faltan tareas en la matriz ejecutiva: ${missing.join(', ')}.`);
    }
    return projects.map(project => changes.get(project.projectId) ?? project);
  }

  globalThis.dteExecutiveMatrix = Object.freeze({findHeader,merge});
})();
