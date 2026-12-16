(() => {
  const normalize = name => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
  // Organigrama DTE del 4 de diciembre de 2026, contrastado con el padrón de Planner.
  const people = [
    ['Carlos Hernán García Arango', 'Subdirección de Estructuración de Proyectos', ['Carlos Hernán García', 'Carlos García']],
    ['Gladys Gutiérrez Buitrago', 'Subdirección de Reglamentación Técnica e Innovación', ['Gladys Gutiérrez', 'Gladis Gutiérrez Buitrago', 'Gladis Gutiérrez']],
    ['Dagoberto Cabrales Contreras', 'Subdirección de Planificación de Infraestructura', ['Dagoberto Cabrales']],
    ['Jairo Fernando Argüello Urrego', 'Subdirección de Sostenibilidad', ['Jairo Argüello']],
    ['Jhoen Antulio Valero Rojas', 'Subdirección de Gestión del Riesgo', ['Jhoen', 'Jhoen Valero']],
    ['Angélica Espitia Silva', 'Gerencia de Fuentes de Financiación', []],
    ['Luis Carlos Mantilla Pérez', 'Gerencia de Peajes', ['Luis Carlos Mantilla']],
    ['Wilson Barón Ávila', 'Gerencia de Eventos Climáticos y Terremotos', ['Wilson Barón']],
    ['Daniel Arturo Álvarez Castaño', 'Asesoría Estratégica de la DTE', ['Daniel Arturo Álvarez', 'Daniel Álvarez Castaño']],
    ['Juan Ernesto Vélez', 'Dirección Técnica y de Estructuración', []],
    ['DEO', 'Dirección de Ejecución y Operación', []],
    ['Andrés Marcelo', '', []],
  ];
  const byName = new Map(people.flatMap(([name, dependency, aliases]) =>
    [name, ...aliases].map(alias => [normalize(alias), {name, dependency}])
  ));
  const sgicSuffix = /\s*-?\s*\(SGIC\)$/i;

  function resolve(assigned) {
    const name = assigned.replace(sgicSuffix, '').trim().replace(/\.$/, '');
    const profile = byName.get(normalize(name));
    const recordedUnit = sgicSuffix.test(assigned) ? 'Subdirección de Gestión Integral de Carreteras Nacionales' : '';
    return {
      name: profile?.name || name,
      dependency: profile?.dependency || recordedUnit || 'Dependencia por confirmar',
    };
  }

  function forProject(owner) {
    const names = String(owner ?? '').split(';').map(name => name.trim()).filter(Boolean).flatMap(group => {
      // La matriz también usa guiones en listas antiguas. Conserva los apellidos compuestos.
      const parts = group.split(/\s*[-–]\s*(?=\p{L})/u);
      return parts.some(part => byName.has(normalize(part.replace(/\.$/, '')))) ? parts : [group];
    });
    return names.length ? names.map(resolve) : [{name: 'Responsable por confirmar', dependency: ''}];
  }

  globalThis.dteProjectOwners = forProject;
})();
