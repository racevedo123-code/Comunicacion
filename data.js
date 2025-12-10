/**
 * Data for "Instrumento Comunicación y Participación Escuela-Familia"
 * Updated with 17 items provided by the user.
 */

const INSTRUMENT_DATA = {
    // Dimensions extracted from the user text
    dimensions: [
        { id: 'com_bid', name: 'Comunicación Bidireccional' },
        { id: 'cli_aco', name: 'Clima de Acogida y Seguridad' },
        { id: 'apo_apr', name: 'Apoyo al Aprendizaje (Agencia Parental)' },
        { id: 'par_ins', name: 'Participación Institucional' },
        { id: 'bar_fac', name: 'Barreras y Facilitadores' }
    ],

    // Likert Scale
    scale: [
        { value: 1, label: 'Muy en desacuerdo' },
        { value: 2, label: 'En desacuerdo' },
        { value: 3, label: 'Ni de acuerdo ni en desacuerdo' },
        { value: 4, label: 'De acuerdo' },
        { value: 5, label: 'Muy de acuerdo' }
    ],

    // Base list of questions (duplicated for each profile as requested)
    // Format: Text // Dimension // Sub-dimension
    questionsData: [
        {
            text: "La escuela utiliza canales claros y accesibles (app, correos) que me permiten mantenerme informado/a oportunamente sobre las actividades.",
            dimId: "com_bid",
            sub: "Accesibilidad y oportunidad (Estándares PTA)"
        },
        {
            text: "Cuando tengo una duda o sugerencia, sé con quién comunicarme y recibo una respuesta respetuosa en un tiempo razonable.",
            dimId: "com_bid",
            sub: "Capacidad de respuesta institucional"
        },
        {
            text: "Los informes de notas son fáciles de entender y me explican claramente qué está aprendiendo mi hijo/a, no solo la nota.",
            dimId: "com_bid",
            sub: "Alfabetización evaluativa (Epstein Tipo 2)"
        },
        {
            text: "La escuela me consulta periódicamente sobre mis intereses y opiniones para mejorar la gestión educativa.",
            dimId: "com_bid",
            sub: "Apertura a retroalimentación (Bidireccionalidad)"
        },
        {
            text: "Cuando entro a la escuela, me siento bienvenido/a y tratado/a con respeto por todo el personal.",
            dimId: "cli_aco",
            sub: "Sentido de bienvenida (Hoover-Dempsey)"
        },
        {
            text: "La escuela respeta, valora e incorpora la cultura, idioma y tradiciones de mi familia en la vida escolar.",
            dimId: "cli_aco",
            sub: "Competencia cultural y equidad"
        },
        {
            text: "Siento que la escuela es un lugar seguro (física y emocionalmente) para mi hijo/a.",
            dimId: "cli_aco",
            sub: "Seguridad psicológica básica"
        },
        {
            text: "La escuela me ha enseñado estrategias concretas sobre cómo ayudar a mi hijo/a con sus estudios en casa.",
            dimId: "apo_apr",
            sub: "Capacitación parental (Epstein Tipo 4)"
        },
        {
            text: "Los profesores comunican metas altas y positivas, ayudándome a mantener altas expectativas en el hogar.",
            dimId: "apo_apr",
            sub: "Refuerzo positivo y mentalidad de crecimiento"
        },
        {
            text: "Entiendo claramente cuáles son los objetivos de aprendizaje prioritarios para el nivel de mi hijo/a este año.",
            dimId: "apo_apr",
            sub: "Transparencia curricular"
        },
        {
            text: "La escuela ofrece variedad de horarios y formas de participar que se ajustan a mi realidad laboral.",
            dimId: "par_ins",
            sub: "Flexibilidad y reconocimiento de barreras"
        },
        {
            text: "Entiendo claramente cuáles son los objetivos de aprendizaje prioritarios para el nivel de mi hijo/a este año.",
            dimId: "apo_apr",
            sub: "Transparencia curricular",
            note: "Duplicada en listado original"
        },
        {
            text: "La escuela ofrece variedad de horarios y formas de participar que se ajustan a mi realidad laboral.",
            dimId: "par_ins",
            sub: "Flexibilidad y reconocimiento de barreras",
            note: "Duplicada en listado original"
        },
        {
            text: "Conozco el funcionamiento del Consejo Escolar y siento que mi voz está representada en la toma de decisiones.",
            dimId: "par_ins",
            sub: "Empoderamiento político (Epstein Tipo 5)"
        },
        {
            text: "La escuela me facilita información sobre actividades extraescolares o servicios comunitarios.",
            dimId: "par_ins",
            sub: "Colaboración con la comunidad (Epstein Tipo 6)"
        },
        {
            text: "Cuento con el acceso a internet y dispositivos necesarios para la comunicación digital de la escuela.",
            dimId: "bar_fac",
            sub: "Brecha digital"
        },
        {
            text: "Me siento capaz y preparado/a para apoyar a mi hijo/a en sus tareas escolares cuando lo necesita.",
            dimId: "bar_fac",
            sub: "Autoeficacia Parental (Hoover-Dempsey)"
        }
    ],

    get questions() {
        // Generate the questions object for all profiles using the same base data
        const mappedQuestions = this.questionsData.map((q, index) => ({
            id: `q${index + 1}`,
            dimension: q.dimId,
            text: q.text,
            sub: q.sub
        }));

        return {
            docente: mappedQuestions,
            apoderado: mappedQuestions,
            gestion: mappedQuestions
        };
    }
};
