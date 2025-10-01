// --- JAVASCRIPT PURO ---

let contenido = []; // Array principal que almacena todas las materias, temas y preguntas.
const generarId = (prefijo) => prefijo + '-' + Date.now() + Math.floor(Math.random() * 1000);

// --- Gestión de Pestañas ---
const mostrarPestana = (id) => {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-button').forEach(el => el.classList.remove('active'));

    document.getElementById(id).classList.add('active');
    document.querySelector(`.tab-button[onclick="mostrarPestana('${id}')"]`).classList.add('active');

    if (id === 'examen') {
        actualizarSelectsChoice(); // Asegura que los selects del examen estén actualizados
    }
};

// --- Funciones de Inicialización/Renderizado (Admin) ---

const inicializar = () => {
    renderMaterias();
    generarCamposOpciones();
    actualizarSelectsAdmin();
    actualizarSelectsChoice();
};

const generarCamposOpciones = () => {
    const container = document.getElementById('opciones-container');
    container.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const div = document.createElement('div');
        div.className = 'option-group';
        div.innerHTML = `
                    <input type="radio" id="opcion-correcta-${i}" name="correcta-radio" value="${i}">
                    <input type="text" id="opcion-${i}" class="opcion-input" placeholder="Opción ${String.fromCharCode(65 + i)}">
                `;
        container.appendChild(div);
    }
};

const renderMaterias = () => {
    const lista = document.getElementById('materias-lista');
    lista.innerHTML = contenido.length === 0 ? '<p>No hay materias dadas de alta.</p>' : '';

    contenido.forEach(materia => {
        const item = document.createElement('div');
        item.className = 'list-item';
        item.innerHTML = `
                    <span>📚 ${materia.nombre} (${materia.temas.length} temas)</span>
                    <div class="list-actions">
                        <button class="btn btn-danger btn-sm" onclick="eliminarMateria('${materia.id}')">Eliminar</button>
                    </div>
                `;
        lista.appendChild(item);
    });
    actualizarSelectsAdmin();
};

const actualizarSelectsAdmin = () => {
    const selectsAdmin = [
        document.getElementById('materia-select-tema'),
        document.getElementById('materia-select-pregunta')
    ];

    selectsAdmin.forEach(select => {
        const selectedValue = select.value; // Conservar selección si existe
        select.innerHTML = '<option value="">-- Selecciona una Materia --</option>';
        contenido.forEach(materia => {
            const option = document.createElement('option');
            option.value = materia.id;
            option.textContent = materia.nombre;
            select.appendChild(option);
        });
        select.value = selectedValue || "";
    });

    actualizarTemasEnAdmin();
};

const actualizarTemasEnAdmin = () => {
    const materiaIdTema = document.getElementById('materia-select-tema').value;
    const materiaIdPregunta = document.getElementById('materia-select-pregunta').value;

    // Renderiza Temas y select de Temas
    renderTemas(materiaIdTema);

    // Renderiza Preguntas (dependiente de materia-select-pregunta)
    renderPreguntas(materiaIdPregunta);

    // Actualiza el select de temas en la sección de preguntas
    const materiaPregunta = contenido.find(m => m.id === materiaIdPregunta);
    const temaSelectPregunta = document.getElementById('tema-select-pregunta');
    const selectedTemaId = temaSelectPregunta.value; // Conservar selección si existe

    temaSelectPregunta.innerHTML = '<option value="">-- Selecciona el Tema --</option>';
    if (materiaPregunta) {
        materiaPregunta.temas.forEach(tema => {
            const option = document.createElement('option');
            option.value = tema.id;
            option.textContent = tema.nombre;
            temaSelectPregunta.appendChild(option);
        });
    }
    temaSelectPregunta.value = selectedTemaId || "";
};

const renderTemas = (materiaId) => {
    const lista = document.getElementById('temas-lista');
    lista.innerHTML = '';

    const materia = contenido.find(m => m.id === materiaId);

    if (!materia) {
        lista.innerHTML = '<p>Selecciona una materia para ver sus temas.</p>';
        return;
    }

    if (materia.temas.length === 0) {
        lista.innerHTML = '<p>Esta materia no tiene temas dados de alta.</p>';
    } else {
        materia.temas.forEach(tema => {
            const item = document.createElement('div');
            item.className = 'list-item';
            item.innerHTML = `
                        <span>📝 ${tema.nombre} (${tema.preguntas.length} preguntas)</span>
                        <div class="list-actions">
                            <button class="btn btn-danger btn-sm" onclick="eliminarTema('${materia.id}', '${tema.id}')">Eliminar</button>
                        </div>
                    `;
            lista.appendChild(item);
        });
    }
};

const renderPreguntas = (materiaId) => {
    const lista = document.getElementById('preguntas-lista');
    lista.innerHTML = '';

    const materia = contenido.find(m => m.id === materiaId);
    if (!materia) {
        lista.innerHTML = '<p>Selecciona una materia para ver sus preguntas.</p>';
        return;
    }

    let totalPreguntas = 0;
    materia.temas.forEach(tema => {
        totalPreguntas += tema.preguntas.length;
        tema.preguntas.forEach((pregunta) => {
            const opcionCorrecta = String.fromCharCode(65 + pregunta.correcta);
            const item = document.createElement('div');
            item.className = 'list-item';
            item.style.flexDirection = 'column';
            item.style.alignItems = 'flex-start';

            item.innerHTML = `
                        <div style="font-size: 0.9em; color: var(--secondary);">[${tema.nombre}]</div>
                        <div style="font-weight: bold; margin-bottom: 5px;">Q: ${pregunta.enunciado}</div>
                        <div style="font-size: 0.9em;">
                            Respuesta Correcta: 
                            <strong style="color: var(--success);">${opcionCorrecta} - ${pregunta.opciones[pregunta.correcta] || '[VACÍO]'}</strong>
                        </div>
                        <div class="list-actions" style="margin-top: 10px;">
                            <button class="btn btn-danger btn-sm" onclick="eliminarPregunta('${materia.id}', '${tema.id}', '${pregunta.id}')">Eliminar</button>
                        </div>
                    `;
            lista.appendChild(item);
        });
    });

    if (totalPreguntas === 0) {
        lista.innerHTML = '<p>No hay preguntas dadas de alta en esta materia.</p>';
    }
};

// --- Funciones de Lógica (Agregar/Eliminar Admin) ---

const agregarMateria = () => {
    const input = document.getElementById('materia-nombre');
    const nombre = input.value.trim();

    if (!nombre) {
        alert('El nombre de la materia no puede estar vacío.');
        return;
    }

    const nuevaMateria = { id: generarId('m'), nombre: nombre, temas: [] };

    contenido.push(nuevaMateria);
    input.value = '';
    renderMaterias();
    actualizarSelectsChoice(); // Actualizar selectores del examen
};

const eliminarMateria = (id) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta materia? Se eliminarán todos sus temas y preguntas.')) return;
    contenido = contenido.filter(m => m.id !== id);
    renderMaterias();
    actualizarTemasEnAdmin();
    actualizarSelectsChoice(); // Actualizar selectores del examen
};

const agregarTema = () => {
    const materiaId = document.getElementById('materia-select-tema').value;
    const nombre = document.getElementById('tema-nombre').value.trim();

    if (!materiaId) { alert('Debes seleccionar una materia.'); return; }
    if (!nombre) { alert('El nombre del tema no puede estar vacío.'); return; }

    const materia = contenido.find(m => m.id === materiaId);
    if (materia) {
        const nuevoTema = { id: generarId('t'), nombre: nombre, preguntas: [] };
        materia.temas.push(nuevoTema);
        document.getElementById('tema-nombre').value = '';
        renderTemas(materiaId);
        actualizarTemasEnAdmin();
        actualizarTemasEnChoice(); // Actualizar selectores del examen
    }
};

const eliminarTema = (materiaId, temaId) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este tema? Se eliminarán todas sus preguntas.')) return;
    const materia = contenido.find(m => m.id === materiaId);
    if (materia) {
        materia.temas = materia.temas.filter(t => t.id !== temaId);
        renderTemas(materiaId);
        actualizarTemasEnAdmin();
        actualizarTemasEnChoice(); // Actualizar selectores del examen
    }
};

const agregarPregunta = () => {
    const materiaId = document.getElementById('materia-select-pregunta').value;
    const temaId = document.getElementById('tema-select-pregunta').value;
    const enunciado = document.getElementById('pregunta-enunciado').value.trim();
    const opcionesInputs = Array.from(document.querySelectorAll('.opcion-input'));
    const radioCorrecto = document.querySelector('input[name="correcta-radio"]:checked');

    if (!materiaId || !temaId) { alert('Debes seleccionar una materia y un tema.'); return; }
    if (!enunciado) { alert('El enunciado de la pregunta no puede estar vacío.'); return; }
    if (!radioCorrecto) { alert('Debes seleccionar la opción correcta.'); return; }

    const opciones = opcionesInputs.map(input => input.value.trim());
    const correctaIndex = parseInt(radioCorrecto.value);

    const nuevaPregunta = {
        id: generarId('p'),
        enunciado: enunciado,
        opciones: opciones,
        correcta: correctaIndex
    };

    const materia = contenido.find(m => m.id === materiaId);
    if (materia) {
        const tema = materia.temas.find(t => t.id === temaId);
        if (tema) {
            tema.preguntas.push(nuevaPregunta);

            // Limpiar formulario
            document.getElementById('pregunta-enunciado').value = '';
            opcionesInputs.forEach(input => input.value = '');
            radioCorrecto.checked = false;

            // Re-renderizar
            renderPreguntas(materiaId);
            renderTemas(document.getElementById('materia-select-tema').value);
        }
    }
};

const eliminarPregunta = (materiaId, temaId, preguntaId) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta pregunta?')) return;
    const materia = contenido.find(m => m.id === materiaId);
    if (materia) {
        const tema = materia.temas.find(t => t.id === temaId);
        if (tema) {
            tema.preguntas = tema.preguntas.filter(p => p.id !== preguntaId);
            renderPreguntas(materiaId);
            renderTemas(document.getElementById('materia-select-tema').value);
        }
    }
};

// --- Funciones de Persistencia (JSON) ---

const guardarJSON = () => {
    const contenidoJSON = JSON.stringify(contenido, null, 2);
    const blob = new Blob([contenidoJSON], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'contenido_gestor_' + Date.now() + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert('Contenido descargado como JSON.');
};

const cargarContenido = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const contenidoCargado = JSON.parse(e.target.result);
            if (Array.isArray(contenidoCargado)) {
                contenido = contenidoCargado;
                inicializar(); // Re-renderiza toda la interfaz
                alert('Contenido cargado exitosamente.');
            } else {
                alert('Error: El formato del JSON no es un array válido.');
            }
        } catch (error) {
            console.error('Error al parsear JSON:', error);
            alert('Error al cargar el archivo. Asegúrate de que es un JSON válido.');
        }
    };
    reader.readAsText(file);
};

// --- Lógica del Examen (Choice) ---

let preguntasExamen = []; // Almacena las preguntas del tema seleccionado

const actualizarSelectsChoice = () => {
    const selectMateria = document.getElementById('materia-select-choice');
    const selectedMateriaId = selectMateria.value;

    selectMateria.innerHTML = '<option value="">-- Selecciona una Materia --</option>';
    contenido.forEach(materia => {
        const option = document.createElement('option');
        option.value = materia.id;
        option.textContent = materia.nombre;
        selectMateria.appendChild(option);
    });
    selectMateria.value = selectedMateriaId || "";
    actualizarTemasEnChoice();
};

const actualizarTemasEnChoice = () => {
    const materiaId = document.getElementById('materia-select-choice').value;
    const selectTema = document.getElementById('tema-select-choice');
    const selectedTemaId = selectTema.value;

    selectTema.innerHTML = '<option value="">-- Selecciona un Tema --</option>';

    const materia = contenido.find(m => m.id === materiaId);
    if (materia) {
        materia.temas.forEach(tema => {
            if (tema.preguntas.length > 0) {
                const option = document.createElement('option');
                option.value = tema.id;
                option.textContent = `${tema.nombre} (${tema.preguntas.length} preguntas)`;
                selectTema.appendChild(option);
            }
        });
    }
    selectTema.value = selectedTemaId || "";
    // Ocultar examen al cambiar selección
    document.getElementById('examen-container').innerHTML = '';
    document.getElementById('boton-evaluar-container').style.display = 'none';
    document.getElementById('resultado-examen').style.display = 'none';
};

const iniciarExamen = () => {
    const materiaId = document.getElementById('materia-select-choice').value;
    const temaId = document.getElementById('tema-select-choice').value;
    const examenContainer = document.getElementById('examen-container');
    const botonEvaluar = document.getElementById('boton-evaluar-container');
    document.getElementById('resultado-examen').style.display = 'none';
    document.getElementById('resultado-examen').className = 'resultado';
    document.getElementById('resultado-examen').innerHTML = '';

    if (!materiaId || !temaId) {
        alert('Debes seleccionar una materia y un tema para iniciar el examen.');
        return;
    }

    const materia = contenido.find(m => m.id === materiaId);
    const tema = materia ? materia.temas.find(t => t.id === temaId) : null;

    if (!tema || tema.preguntas.length === 0) {
        examenContainer.innerHTML = '<p class="alert-danger">Este tema no tiene preguntas para el examen.</p>';
        botonEvaluar.style.display = 'none';
        return;
    }

    preguntasExamen = tema.preguntas;
    examenContainer.innerHTML = '';

    preguntasExamen.forEach((pregunta, index) => {
        const preguntaDiv = document.createElement('div');
        preguntaDiv.style.marginBottom = '25px';
        preguntaDiv.style.border = '1px solid #ccc';
        preguntaDiv.style.padding = '15px';
        preguntaDiv.style.borderRadius = '6px';

        preguntaDiv.innerHTML = `<div class="choice-pregunta-enunciado">${index + 1}. ${pregunta.enunciado}</div>`;

        pregunta.opciones.forEach((opcion, i) => {
            const opcionId = `q${index}-op${i}`;
            const opcionDiv = document.createElement('div');
            opcionDiv.className = 'choice-option';
            opcionDiv.innerHTML = `
                        <input type="radio" id="${opcionId}" name="pregunta-${index}" value="${i}">
                        <label for="${opcionId}">${String.fromCharCode(65 + i)}: ${opcion || '[Opción Vacía]'}</label>
                    `;
            preguntaDiv.appendChild(opcionDiv);
        });
        examenContainer.appendChild(preguntaDiv);
    });

    botonEvaluar.style.display = 'block';
};

const evaluarExamen = () => {
    let aciertos = 0;
    const examenContainer = document.getElementById('examen-container');
    const resultadoDiv = document.getElementById('resultado-examen');

    if (preguntasExamen.length === 0) return;

    // Recorrer todas las preguntas del examen
    preguntasExamen.forEach((pregunta, index) => {
        const nombreRadio = `pregunta-${index}`;
        const respuestaSeleccionada = document.querySelector(`input[name="${nombreRadio}"]:checked`);
        const preguntaDiv = examenContainer.children[index];

        // Remover clases de feedback anteriores
        preguntaDiv.querySelectorAll('.choice-option').forEach(el => {
            el.classList.remove('correcta', 'incorrecta');
        });

        // Mostrar la opción correcta
        const opcionCorrectaIndex = pregunta.correcta;
        const opcionCorrectaElement = document.getElementById(`q${index}-op${opcionCorrectaIndex}`).closest('.choice-option');
        opcionCorrectaElement.classList.add('correcta');

        if (respuestaSeleccionada) {
            const respuestaIndex = parseInt(respuestaSeleccionada.value);

            if (respuestaIndex === opcionCorrectaIndex) {
                aciertos++;
            } else {
                // Marcar la respuesta del usuario como incorrecta (rojo)
                respuestaSeleccionada.closest('.choice-option').classList.add('incorrecta');
            }
        }

        // Deshabilitar todas las opciones después de la evaluación
        preguntaDiv.querySelectorAll('input[type="radio"]').forEach(radio => radio.disabled = true);
    });

    // Mostrar resultados
    const totalPreguntas = preguntasExamen.length;
    const porcentaje = (aciertos / totalPreguntas) * 100;
    const esAprobado = porcentaje >= 60; // Definimos un 60% como aprobado, por ejemplo.

    resultadoDiv.innerHTML = `
                Resultados del Examen:<br>
                Aciertos: ${aciertos} de ${totalPreguntas}<br>
                Porcentaje: ${porcentaje.toFixed(2)}%
            `;
    resultadoDiv.className = `resultado ${esAprobado ? 'aprobado' : 'reprobado'}`;
    resultadoDiv.style.display = 'block';

    // Ocultar botón de evaluar
    document.getElementById('boton-evaluar-container').style.display = 'none';
};


// Inicia la aplicación al cargar el script
window.onload = inicializar;

