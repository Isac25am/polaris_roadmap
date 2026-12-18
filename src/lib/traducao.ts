// Tradução da interface. O código é escrito em português; aqui trocamos só o texto exibido.
// Conteúdo de aulas, questões e redação fica em português, como nas provas.

export type Idioma = "pt" | "en" | "es";

const TEXTOS: Record<string, [string, string]> = {
  "Página não encontrada": ["Page not found", "Página no encontrada"],
  "O conteúdo que você buscou não existe ou foi movido.": [
    "The page you were looking for does not exist or was moved.",
    "El contenido que buscaste no existe o fue movido.",
  ],
  "Voltar ao início": ["Back to home", "Volver al inicio"],
  "Algo deu errado": ["Something went wrong", "Algo salió mal"],
  "Tente novamente ou volte para a página inicial.": [
    "Try again or go back to the home page.",
    "Inténtalo de nuevo o vuelve al inicio.",
  ],
  "Tentar novamente": ["Try again", "Intentar de nuevo"],
  Início: ["Home", "Inicio"],
  Cronograma: ["Schedule", "Cronograma"],
  Redação: ["Essay", "Redacción"],
  Progresso: ["Progress", "Progreso"],
  "Meu perfil": ["My profile", "Mi perfil"],
  Sair: ["Sign out", "Salir"],
  "Olá,": ["Hi,", "Hola,"],
  estudante: ["student", "estudiante"],
  "O que estudar hoje": ["What to study today", "Qué estudiar hoy"],
  "3 a 4 blocos focados, entre 30 e 60 min, priorizados pela IA conforme a sua banca.": [
    "3 to 4 focused blocks of 30 to 60 min, prioritized for your exam.",
    "3 a 4 bloques de 30 a 60 min, priorizados según tu examen.",
  ],
  dias: ["days", "días"],
  "data prevista": ["expected date", "fecha prevista"],
  "Vamos montar seu cronograma completo": [
    "Let's build your full schedule",
    "Vamos a armar tu cronograma completo",
  ],
  "A IA vai criar um plano dia a dia (": [
    "AI will create a day-by-day plan (",
    "La IA creará un plan día a día (",
  ],
  ") com priorização inteligente até sua prova.": [
    ") with smart priorities up to your exam.",
    ") con prioridades inteligentes hasta tu examen.",
  ],
  "Gerando...": ["Generating...", "Generando..."],
  "Gerar cronograma com IA": ["Generate schedule with AI", "Generar cronograma con IA"],
  "Revisões de hoje": ["Today's reviews", "Repasos de hoy"],
  "tópicos voltam": ["topics come back", "temas vuelven"],
  "tópico volta": ["topic comes back", "tema vuelve"],
  "hoje para fixar na memória. Tente lembrar antes de reler.": [
    "today to stick in memory. Try to recall before rereading.",
    "hoy para fijarlos en la memoria. Intenta recordar antes de releer.",
  ],
  Hoje: ["Today", "Hoy"],
  "blocos ·": ["blocks ·", "bloques ·"],
  concluídos: ["done", "completados"],
  Regenerar: ["Regenerate", "Regenerar"],
  "Regenerar o cronograma?": ["Regenerate the schedule?", "¿Regenerar el cronograma?"],
  "Os blocos de estudo que você ainda não concluiu serão substituídos por um plano novo. Blocos já concluídos e revisões agendadas continuam como estão.":
    [
      "Unfinished study blocks will be replaced by a new plan. Finished blocks and scheduled reviews stay as they are.",
      "Los bloques sin terminar se sustituirán por un plan nuevo. Los terminados y los repasos programados se mantienen.",
    ],
  Cancelar: ["Cancel", "Cancelar"],
  "Nada planejado para hoje. Aproveite um descanso ativo — ou regenere o cronograma.": [
    "Nothing planned for today. Enjoy an active rest, or regenerate the schedule.",
    "Nada planeado para hoy. Disfruta un descanso activo o regenera el cronograma.",
  ],
  Dom: ["Sun", "Dom"],
  Seg: ["Mon", "Lun"],
  Ter: ["Tue", "Mar"],
  Qua: ["Wed", "Mié"],
  Qui: ["Thu", "Jue"],
  Sex: ["Fri", "Vie"],
  Sáb: ["Sat", "Sáb"],
  "Visão Semanal": ["Week view", "Vista semanal"],
  bloco: ["block", "bloque"],
  Revisão: ["Review", "Repaso"],
  Estudo: ["Study", "Estudio"],
  "Não consegui carregar seu cronograma": [
    "I couldn't load your schedule",
    "No pude cargar tu cronograma",
  ],
  "Foi só um problema ao buscar os dados: nada do seu cronograma foi apagado. Tente de novo em alguns segundos.":
    [
      "It was only a problem fetching data: nothing was deleted. Try again in a few seconds.",
      "Solo fue un problema al buscar los datos: no se borró nada. Inténtalo en unos segundos.",
    ],
  "Tentando...": ["Trying...", "Intentando..."],
  "Tentar de novo": ["Try again", "Intentar de nuevo"],
  "Montando seu plano": ["Building your plan", "Armando tu plan"],
  "Analisando seu perfil, priorizando temas e distribuindo os estudos. Você poderá revisar tudo ao final.":
    [
      "Analyzing your profile, prioritizing topics and spreading your study. You can review it all at the end.",
      "Analizando tu perfil, priorizando temas y distribuyendo el estudio. Podrás revisarlo todo al final.",
    ],
  "Não consegui gerar o cronograma agora. Tente novamente em instantes.": [
    "I couldn't generate the schedule now. Try again shortly.",
    "No pude generar el cronograma ahora. Inténtalo en unos instantes.",
  ],
  "Conteúdo gerado por IA no estilo da banca. Pode conter erros: confira com seu professor ou materiais oficiais.":
    [
      "AI-generated content in the exam's style. It may contain errors: check with your teacher or official material.",
      "Contenido generado por IA al estilo del examen. Puede tener errores: confirma con tu profesor o material oficial.",
    ],
  Voltar: ["Back", "Volver"],
  "Voltar ao cronograma": ["Back to schedule", "Volver al cronograma"],
  "Estudo inicial": ["First study", "Estudio inicial"],
  Tempo: ["Time", "Tiempo"],
  Método: ["Method", "Método"],
  Pausas: ["Breaks", "Pausas"],
  "5 min a cada 25": ["5 min every 25", "5 min cada 25"],
  Aula: ["Lesson", "Clase"],
  Apostila: ["Handout", "Apuntes"],
  Questões: ["Questions", "Preguntas"],
  "A apostila abre depois que você tentar as questões: lembrar antes de reler ajuda a fixar o conteúdo.":
    [
      "The handout opens after you try the questions: recalling before rereading helps you remember.",
      "Los apuntes se abren después de intentar las preguntas: recordar antes de releer ayuda a fijar.",
    ],
  "Esta parte não ficou pronta a tempo.": [
    "This part was not ready in time.",
    "Esta parte no estuvo lista a tiempo.",
  ],
  "Gerar aula novamente": ["Generate lesson again", "Generar la clase de nuevo"],
  "Preparando sua aula…": ["Preparing your lesson…", "Preparando tu clase…"],
  "Antes de abrir a apostila, teste o que você aprendeu.": [
    "Before opening the handout, test what you learned.",
    "Antes de abrir los apuntes, prueba lo que aprendiste.",
  ],
  "Praticar agora": ["Practice now", "Practicar ahora"],
  "Gerar apostila novamente": ["Generate handout again", "Generar los apuntes de nuevo"],
  "Preparando sua apostila…": ["Preparing your handout…", "Preparando tus apuntes…"],
  "Erro ao gerar questões.": ["Error generating questions.", "Error al generar preguntas."],
  Questão: ["Question", "Pregunta"],
  "Por que está certa:": ["Why it is right:", "Por qué es correcta:"],
  "Por que está errada:": ["Why it is wrong:", "Por qué es incorrecta:"],
  "Vamos começar": ["Let's start", "Vamos a empezar"],
  "Me conta sobre você": ["Tell me about you", "Cuéntame sobre ti"],
  "Essas informações ajudam a IA a montar o cronograma ideal para os seus dias.": [
    "This helps build the right schedule for your days.",
    "Esto ayuda a armar el cronograma ideal para tus días.",
  ],
  "Seu nome": ["Your name", "Tu nombre"],
  "Quais vestibulares você vai prestar?": [
    "Which exams will you take?",
    "¿Qué exámenes vas a presentar?",
  ],
  "Quantas horas por dia você consegue estudar?": [
    "How many hours a day can you study?",
    "¿Cuántas horas al día puedes estudiar?",
  ],
  "Recomendado: 2 a 4h/dia, com 3 a 4 blocos de 30-60 min.": [
    "Recommended: 2 to 4h a day, in 3 to 4 blocks of 30-60 min.",
    "Recomendado: 2 a 4 h al día, en 3 a 4 bloques de 30-60 min.",
  ],
  "Quantos dias por semana?": ["How many days a week?", "¿Cuántos días por semana?"],
  "Salvando...": ["Saving...", "Guardando..."],
  "Concluir e ver meu cronograma": ["Finish and see my schedule", "Terminar y ver mi cronograma"],
  "Seu progresso": ["Your progress", "Tu progreso"],
  "Ainda não há dados para mostrar": ["No data to show yet", "Aún no hay datos"],
  "Ir para o cronograma": ["Go to schedule", "Ir al cronograma"],
  "Baseado nas suas últimas": ["Based on your last", "Basado en tus últimas"],
  "questões respondidas.": ["answered questions.", "preguntas respondidas."],
  "Taxa de acerto": ["Accuracy", "Tasa de aciertos"],
  "Blocos concluídos": ["Blocks done", "Bloques completados"],
  "Pontos fracos": ["Weak points", "Puntos débiles"],
  "tópicos para reforçar": ["topics to reinforce", "temas a reforzar"],
  "Desempenho por matéria": ["Performance by subject", "Desempeño por materia"],
  "Onde reforçar": ["Where to reinforce", "Dónde reforzar"],
  "Gerar de novo": ["Generate again", "Generar de nuevo"],
  "Gerar relatório": ["Generate report", "Generar informe"],
  "Laboratório de escrita": ["Writing lab", "Laboratorio de escritura"],
  "Escolha um tema de redações anteriores do ENEM, leia a proposta, escreva e receba a correção por competência.":
    [
      "Choose a past ENEM theme (essays are written in Portuguese), read the prompt, write and get feedback by skill.",
      "Elige un tema anterior del ENEM (se escribe en portugués), lee la propuesta, escribe y recibe la corrección.",
    ],
  "Trocar de tema": ["Change theme", "Cambiar de tema"],
  "Li a proposta — começar a escrever": [
    "I read the prompt — start writing",
    "Leí la propuesta — empezar a escribir",
  ],
  "1. Escolha o tema": ["1. Choose the theme", "1. Elige el tema"],
  "· Proposta": ["· Prompt", "· Propuesta"],
  "Textos motivadores": ["Source texts", "Textos motivadores"],
  "Estão na prova oficial do ENEM, na página": [
    "They are in the official ENEM paper, on page",
    "Están en el examen oficial del ENEM, en la página",
  ],
  "do PDF. Leia tudo antes de escrever.": [
    "of the PDF. Read everything before writing.",
    "del PDF. Lee todo antes de escribir.",
  ],
  "Abrir os textos na prova (pág.": [
    "Open the texts in the paper (p.",
    "Abrir los textos en el examen (pág.",
  ],
  Caracteres: ["Characters", "Caracteres"],
  Palavras: ["Words", "Palabras"],
  Parágrafos: ["Paragraphs", "Párrafos"],
  Frases: ["Sentences", "Frases"],
  "✓ mínimo atingido": ["✓ minimum reached", "✓ mínimo alcanzado"],
  "/ mín.": ["/ min.", "/ mín."],
  "2. Sua redação —": ["2. Your essay —", "2. Tu redacción —"],
  "O texto e o resultado ficam somente nesta tela e são apagados ao sair ou atualizar.": [
    "Text and result stay only on this screen and are erased when you leave or reload.",
    "El texto y el resultado quedan solo en esta pantalla y se borran al salir o actualizar.",
  ],
  "Escreva aqui sua redação completa…": [
    "Write your full essay here (in Portuguese)…",
    "Escribe aquí tu redacción completa (en portugués)…",
  ],
  "Escreva pelo menos 80 caracteres. A correção costuma levar até 35 segundos; se precisar, o site tenta de novo sozinho.":
    [
      "Write at least 80 characters. Grading usually takes up to 35 seconds; if needed, the site retries on its own.",
      "Escribe al menos 80 caracteres. La corrección suele tardar hasta 35 segundos; si hace falta, el sitio reintenta solo.",
    ],
  "Corrigindo sua redação…": ["Grading your essay…", "Corrigiendo tu redacción…"],
  "Corrigir novamente": ["Grade again", "Corregir de nuevo"],
  "Corrigir com IA": ["Grade with AI", "Corregir con IA"],
  "Avaliando cada competência…": ["Evaluating each skill…", "Evaluando cada competencia…"],
  "Correção pelos critérios da banca": [
    "Graded by the criteria of",
    "Corrección según los criterios de",
  ],
  "Sua nota estimada": ["Your estimated score", "Tu nota estimada"],
  "O que você acertou": ["What you did well", "Lo que hiciste bien"],
  "Pontos a melhorar": ["To improve", "A mejorar"],
  "Próximos passos": ["Next steps", "Próximos pasos"],
  "Bem-vindo de volta": ["Welcome back", "Bienvenido de nuevo"],
  "Acesse sua conta ou crie uma gratuita.": [
    "Sign in or create a free account.",
    "Entra en tu cuenta o crea una gratis.",
  ],
  "Entre para continuar de onde você parou.": [
    "Sign in to continue where you left off.",
    "Entra para continuar donde quedaste.",
  ],
  Entrar: ["Sign in", "Entrar"],
  "Criar conta": ["Create account", "Crear cuenta"],
  "Entrando...": ["Signing in...", "Entrando..."],
  "E-mail": ["Email", "Correo"],
  Senha: ["Password", "Contraseña"],
  "Esqueci minha senha": ["I forgot my password", "Olvidé mi contraseña"],
  "Você precisa confirmar seu e-mail antes de entrar.": [
    "You need to confirm your email before signing in.",
    "Debes confirmar tu correo antes de entrar.",
  ],
  "Reenviar e-mail de confirmação": [
    "Resend confirmation email",
    "Reenviar correo de confirmación",
  ],
  "Confirme seu e-mail": ["Confirm your email", "Confirma tu correo"],
  "Enviamos um link de confirmação para": [
    "We sent a confirmation link to",
    "Enviamos un enlace de confirmación a",
  ],
  ". Clique nele para ativar sua conta. Não chegou? Confira a pasta de spam.": [
    ". Click it to activate your account. Not there? Check your spam folder.",
    ". Haz clic para activar tu cuenta. ¿No llegó? Revisa el spam.",
  ],
  "Como você quer ser chamado": ["What should we call you", "Cómo quieres que te llamemos"],
  "Criando...": ["Creating...", "Creando..."],
  "Criar conta gratuita": ["Create free account", "Crear cuenta gratis"],
  "Verifique seu e-mail": ["Check your email", "Revisa tu correo"],
  "Se existir uma conta com": ["If an account exists for", "Si existe una cuenta con"],
  "Enviar novamente": ["Send again", "Enviar de nuevo"],
  "Informe o e-mail da sua conta e enviaremos um link para você criar uma nova senha.": [
    "Enter your account email and we will send a link to create a new password.",
    "Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva contraseña.",
  ],
  "Enviando...": ["Sending...", "Enviando..."],
  "Enviar link de redefinição": ["Send reset link", "Enviar enlace"],
  "Voltar para o login": ["Back to sign in", "Volver al inicio de sesión"],
  "Começar de graça": ["Start for free", "Empezar gratis"],
  "Seu norte nos estudos": ["Your study north star", "Tu norte en los estudios"],
  "A preparação que você merece para o": [
    "The preparation you deserve for",
    "La preparación que mereces para el",
  ],
  "e a": ["and", "y la"],
  "Polaris Roadmap é um tutor com inteligência artificial que monta seu cronograma, ensina cada tópico, gera questões no estilo da sua banca e te mostra exatamente onde melhorar. Sem cobrar nada.":
    [
      "Polaris Roadmap is an AI tutor that builds your schedule, teaches each topic, writes exam-style questions and shows where to improve. Free of charge.",
      "Polaris Roadmap es un tutor con IA que arma tu cronograma, enseña cada tema, crea preguntas al estilo del examen y muestra dónde mejorar. Gratis.",
    ],
  "Leva menos de 1 minuto": ["Takes less than 1 minute", "Toma menos de 1 minuto"],
  "Cronograma feito para você": ["A schedule made for you", "Un cronograma hecho para ti"],
  "Conta quanto tempo tem por dia e a IA monta a semana inteira, focando no que cai mais e no que você erra mais.":
    [
      "Tell how much time you have and the whole week is planned around what matters most and what you miss most.",
      "Indica tu tiempo y se arma la semana según lo que más cae y lo que más fallas.",
    ],
  "Aula + apostila + questões": ["Lesson + handout + questions", "Clase + apuntes + preguntas"],
  "Cada bloco vem com explicação didática, material de aprofundamento e questões inéditas no estilo da banca.":
    [
      "Each block has a clear explanation, deeper material and new exam-style questions.",
      "Cada bloque trae explicación, material de profundización y preguntas nuevas al estilo del examen.",
    ],
  "Relatório de evolução": ["Progress report", "Informe de evolución"],
  "A IA analisa onde você trava e gera um plano de recuperação personalizado em texto, com foco nas próximas semanas.":
    [
      "AI finds where you get stuck and writes a recovery plan for the coming weeks.",
      "La IA detecta dónde te trabas y genera un plan de recuperación para las próximas semanas.",
    ],
  "Comece hoje. Sua vaga te espera.": [
    "Start today. Your place is waiting.",
    "Empieza hoy. Tu plaza te espera.",
  ],
  "Mais de 1 milhão de estudantes de escola pública prestam ENEM todo ano. Você não tem que fazer isso sozinho.":
    [
      "Over 1 million public school students take ENEM every year. You don't have to do it alone.",
      "Más de 1 millón de estudiantes de escuela pública rinden el ENEM cada año. No tienes que hacerlo solo.",
    ],
  "Entrar no Polaris Roadmap": ["Enter Polaris Roadmap", "Entrar en Polaris Roadmap"],
  "Polaris Roadmap · feito com cuidado para alunos da rede pública.": [
    "Polaris Roadmap · made with care for public school students.",
    "Polaris Roadmap · hecho con cariño para alumnos de la escuela pública.",
  ],
  "Faltam para o": ["Time left until", "Faltan para"],
  "As senhas não coincidem.": ["The passwords do not match.", "Las contraseñas no coinciden."],
  "Criar nova senha": ["Create new password", "Crear nueva contraseña"],
  "Verificando o link...": ["Checking the link...", "Verificando el enlace..."],
  "Este link de redefinição é inválido ou expirou. Solicite um novo para continuar.": [
    "This reset link is invalid or expired. Request a new one.",
    "Este enlace no es válido o venció. Solicita uno nuevo.",
  ],
  "Solicitar novo link": ["Request new link", "Solicitar nuevo enlace"],
  "Nova senha": ["New password", "Nueva contraseña"],
  "Confirme a nova senha": ["Confirm the new password", "Confirma la nueva contraseña"],
  "Salvar nova senha": ["Save new password", "Guardar nueva contraseña"],
  "Ocultar senha": ["Hide password", "Ocultar contraseña"],
  "Mostrar senha": ["Show password", "Mostrar contraseña"],
  "E-mail ou senha incorretos.": ["Wrong email or password.", "Correo o contraseña incorrectos."],
  Matemática: ["Math", "Matemáticas"],
  "Linguagens e Códigos": ["Languages", "Lenguajes"],
  "Ciências da Natureza": ["Natural Sciences", "Ciencias Naturales"],
  "Ciências Humanas": ["Humanities", "Ciencias Humanas"],
  "Conectado como": ["Signed in as", "Conectado como"],
  Conquistas: ["Achievements", "Logros"],
  "dias seguidos": ["day streak", "días seguidos"],
  "dias de uso": ["days of use", "días de uso"],
  "redações corrigidas": ["essays graded", "redacciones corregidas"],
  "questões respondidas": ["questions answered", "preguntas respondidas"],
  "blocos concluídos": ["blocks done", "bloques completados"],
  Conquistada: ["Earned", "Conseguido"],
  "Meus dados de estudo": ["My study settings", "Mis datos de estudio"],
  "Horas por dia": ["Hours per day", "Horas por día"],
  "Dias por semana": ["Days per week", "Días por semana"],
  "Salvar dados": ["Save", "Guardar"],
  "As mudanças de horas e dias valem na próxima vez que você regenerar o cronograma.": [
    "Changes to hours and days apply the next time you regenerate the schedule.",
    "Los cambios de horas y días se aplican al regenerar el cronograma.",
  ],
  "Aparência e idioma": ["Appearance and language", "Apariencia e idioma"],
  "Idioma do site": ["Site language", "Idioma del sitio"],
  "Aulas, questões, redação e correção continuam em português, como nas provas.": [
    "Lessons, questions, essays and feedback stay in Portuguese, like the exams.",
    "Las clases, preguntas, redacciones y correcciones siguen en portugués, como los exámenes.",
  ],
  "Tema escuro": ["Dark theme", "Tema oscuro"],
  "Texto maior": ["Larger text", "Texto más grande"],
  "Reduzir animações": ["Reduce animations", "Reducir animaciones"],
  "Alterar senha": ["Change password", "Cambiar contraseña"],
  "Senha atual": ["Current password", "Contraseña actual"],
  "Dados salvos!": ["Saved!", "¡Guardado!"],
  "Não consegui salvar agora. Tente novamente.": [
    "I couldn't save now. Try again.",
    "No pude guardar ahora. Inténtalo de nuevo.",
  ],
  "Carregando...": ["Loading...", "Cargando..."],
  "Não consegui carregar seu perfil agora.": [
    "I couldn't load your profile now.",
    "No pude cargar tu perfil ahora.",
  ],
  "Primeiro passo": ["First step", "Primer paso"],
  "Conclua 1 bloco de estudo.": ["Finish 1 study block.", "Termina 1 bloque de estudio."],
  "Ritmo de estudo": ["Study rhythm", "Ritmo de estudio"],
  "Conclua 10 blocos de estudo.": ["Finish 10 study blocks.", "Termina 10 bloques de estudio."],
  Maratonista: ["Marathoner", "Maratonista"],
  "Conclua 50 blocos de estudo.": ["Finish 50 study blocks.", "Termina 50 bloques de estudio."],
  "Memória afiada": ["Sharp memory", "Memoria afilada"],
  "Conclua 5 revisões.": ["Finish 5 reviews.", "Termina 5 repasos."],
  "Mão na massa": ["Hands on", "Manos a la obra"],
  "Responda 10 questões.": ["Answer 10 questions.", "Responde 10 preguntas."],
  "Cem questões": ["A hundred questions", "Cien preguntas"],
  "Responda 100 questões.": ["Answer 100 questions.", "Responde 100 preguntas."],
  "Boa mira": ["Good aim", "Buena puntería"],
  "Acerte 50 questões.": ["Get 50 questions right.", "Acierta 50 preguntas."],
  "Primeira redação": ["First essay", "Primera redacción"],
  "Receba a correção de 1 redação.": [
    "Get 1 essay graded.",
    "Recibe la corrección de 1 redacción.",
  ],
  Escritor: ["Writer", "Escritor"],
  "Receba a correção de 5 redações.": [
    "Get 5 essays graded.",
    "Recibe la corrección de 5 redacciones.",
  ],
  "Nota 800+": ["Score 800+", "Nota 800+"],
  "Tire 800 ou mais em uma redação.": [
    "Score 800 or more on an essay.",
    "Saca 800 o más en una redacción.",
  ],
  "Três dias seguidos": ["Three days in a row", "Tres días seguidos"],
  "Use o site 3 dias seguidos.": ["Use the site 3 days in a row.", "Usa el sitio 3 días seguidos."],
  "Semana completa": ["Full week", "Semana completa"],
  "Use o site 7 dias seguidos.": ["Use the site 7 days in a row.", "Usa el sitio 7 días seguidos."],
  "Um mês de presença": ["A month of presence", "Un mes de constancia"],
  "Use o site em 30 dias diferentes.": [
    "Use the site on 30 different days.",
    "Usa el sitio en 30 días distintos.",
  ],
};

const PADROES: Array<[RegExp, string, string]> = [
  [/^Cronograma de (\d+) dias pronto!$/, "$1-day schedule ready!", "¡Cronograma de $1 días listo!"],
  [
    /^Revisão (\d+)ª agendada para (.+)\.$/,
    "Review $1 scheduled for $2.",
    "Repaso $1 programado para $2.",
  ],
];

export function traduzirTexto(texto: string, idioma: Idioma): string {
  if (idioma === "pt") return texto;
  const i = idioma === "en" ? 0 : 1;
  const limpo = texto.replace(/\s+/g, " ").trim();
  if (!limpo) return texto;
  let novo = Object.prototype.hasOwnProperty.call(TEXTOS, limpo) ? TEXTOS[limpo]![i] : undefined;
  if (novo === undefined) {
    const padrao = PADROES.find(([re]) => re.test(limpo));
    if (padrao) novo = limpo.replace(padrao[0], padrao[i === 0 ? 1 : 2]);
  }
  if (novo === undefined) return texto;
  return (/^\s/.test(texto) ? " " : "") + novo + (/\s$/.test(texto) ? " " : "");
}

// Nunca mexe no que o aluno escreve nem no conteúdo de estudo.
const IGNORAR = 'textarea, script, style, .prose-avanca, [translate="no"]';
const ATRIBUTOS = ["placeholder", "aria-label"];

/** Traduz a tela e o que aparecer depois. Devolve a função que desliga. */
export function iniciarTraducao(idioma: Idioma): () => void {
  if (idioma === "pt") return () => {};

  function no(alvo: Node) {
    if (alvo.nodeType === Node.TEXT_NODE) {
      if (alvo.parentElement?.closest(IGNORAR)) return;
      const novo = traduzirTexto(alvo.nodeValue ?? "", idioma);
      if (novo !== alvo.nodeValue) alvo.nodeValue = novo;
      return;
    }
    if (!(alvo instanceof Element)) return;
    for (const nome of ATRIBUTOS) {
      const valor = alvo.getAttribute(nome);
      if (!valor) continue;
      const novo = traduzirTexto(valor, idioma);
      if (novo !== valor) alvo.setAttribute(nome, novo);
    }
    alvo.childNodes.forEach(no);
  }

  const observador = new MutationObserver((mudancas) => {
    for (const m of mudancas) {
      if (m.type === "childList") m.addedNodes.forEach(no);
      else no(m.target);
    }
  });
  no(document.body);
  observador.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATRIBUTOS,
  });
  return () => observador.disconnect();
}
