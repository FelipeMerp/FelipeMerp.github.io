import {useEffect,useRef,useState} from 'react'
import {tr,useLanguage} from './Language'
type Entry=[string,string,string,string]
import certs from './certs.json'
function records(es:boolean){
 const item=(name:string,when:string,job:string,role:string,spanish:string,english:string):Entry=>[name,when+' · '+(es?job:role),english,spanish]
 const teaching=item('ITEC Formación Profesional','09/2025 – '+(es?'Actualidad':'Present'),'Profesor de informática y tutor de 1.º DAW','Computer science teacher and first-year DAW tutor','Antequera · Presencial. En 2025/26 impartí Programación, Bases de datos, Entornos de desarrollo, Lenguajes de marcas y Digitalización. En el segundo trimestre asumí todos los módulos de primero. En 2026/27 imparto Programación, Entornos, Lenguajes de marcas, Digitalización, Sostenibilidad e IPE I en primero, y Desarrollo web en entorno cliente y Diseño de interfaces web en segundo. Dedico 30 horas semanales a la docencia y preparo materiales, planifico la evaluación y acompaño al grupo en tutoría. Utilizo Séneca y Google Classroom.','On site in Antequera. In 2025/26 I taught programming, databases, development environments, markup and digitalisation, taking on all first-year modules in the second term. In 2026/27 I teach programming, development environments, markup, digitalisation, sustainability and employability in year one, plus client-side development and web interface design in year two. My 30-hour teaching week includes course planning, materials, assessment and tutoring. I use Séneca and Google Classroom.')
 const dabo=item('Dabo','07/2025 – 09/2025','Formador en ciberseguridad','Cybersecurity trainer','Antequera · Remoto. Impartí las 60 horas de Seguridad digital básica (IFCT0087) por teleformación. Resolví dudas, hice seguimiento del alumnado y evalué su progreso.','Remote, Antequera. I taught the 60-hour Basic Digital Security course (IFCT0087) online, supported learners and evaluated progress.')
 const ies=item('IES Juan de la Cierva','11/2024 – 02/2025','Prácticas curriculares del MAES','MAES teaching placement','Vélez-Málaga. Como estudiante en prácticas observé y apoyé clases, preparé sesiones y exámenes y colaboré en la corrección. Usé Séneca para asistencia y notas y participé en reuniones de departamento y en el seguimiento de FCT y FP dual.','Vélez-Málaga. As a trainee I observed and supported classes, prepared lessons and tests, helped mark work and used Séneca for attendance and grades. I joined department meetings and assisted with workplace and dual vocational training follow-up.')
 const career:Entry[]=[teaching,dabo,
 item('Balidea','07/2024 – 05/2025','Desarrollador full stack','Full stack developer','Santiago de Compostela · Remoto. Desarrollé aplicaciones con ASP.NET, C# y ASPX y trabajé con SQL Server, T-SQL y Entity Framework. Escribí pruebas unitarias y de integración con NUnit y xUnit. Usé Git y SVN y colaboré en inglés con clientes en equipos Scrum y Kanban.','Remote, Santiago de Compostela. I built ASP.NET applications in C# and ASPX, accessed SQL Server through T-SQL and Entity Framework and wrote unit and integration tests with NUnit and xUnit. I used Git and SVN and worked in English with clients in Scrum and Kanban teams.'),
 item('Altia','08/2023 – 07/2024','Desarrollador full stack','Full stack developer','Valladolid · Remoto. Desarrollé aplicaciones de escritorio y móviles con C#, XAML, CSS, Xamarin y .NET MAUI. Usé LINQ, Entity Framework y T-SQL para datos, SSMS y DBeaver para consultas y Git con SourceTree en equipos Scrum y Kanban.','Remote, Valladolid. I developed desktop and mobile apps with C#, XAML, CSS, Xamarin and .NET MAUI. I used LINQ, Entity Framework and T-SQL, queried data in SSMS and DBeaver and managed Git changes in SourceTree in Scrum and Kanban teams.'),
 item('innovAhead','11/2021 – 05/2023','Desarrollador full stack','Full stack developer','Madrid · Remoto. Desarrollé con .NET, C#, MVC, microservicios, HTML5, JavaScript, AJAX y CSS. Trabajé con LINQ, Entity Framework, T-SQL y Azure DevOps. En Order Bot participé en reuniones diarias en inglés y escribí scripts en Python con MySQL y Excel.','Remote, Madrid. I worked with .NET, C#, MVC, microservices, HTML5, JavaScript, AJAX, CSS, LINQ, Entity Framework, T-SQL and Azure DevOps. On Order Bot I joined daily meetings in English and wrote Python scripts using MySQL and Excel.'),
 item('SPAI innova','10/2021 – 11/2021','Desarrollador de software','Software developer','Écija · Remoto. Trabajé en desarrollo empresarial con Java EE y la herramienta EKON KARAT.','Remote, Écija. I worked on enterprise software using Java EE and EKON KARAT.'),
 item('CTI','06/2021 – 09/2021','Prácticas de ingeniería informática','Software engineering internship','Córdoba · Presencial. Trabajé en desarrollo web con .NET, Visual Basic, HTML5, JavaScript, AJAX y CSS. Consulté datos con Entity Framework, LINQ y T-SQL en Visual Studio 2019 y SSMS.','On site in Córdoba. I used .NET, Visual Basic, HTML5, JavaScript, AJAX and CSS for web development and Entity Framework, LINQ and T-SQL for data access in Visual Studio 2019 and SSMS.'),
 item('DELUX Instalaciones Eléctricas','03/2017 – 06/2017','Prácticas de FP','Vocational placement','Écija · Presencial. Colaboré en mantenimiento eléctrico y en instalaciones de videovigilancia.','On site in Écija. I assisted with electrical maintenance and video surveillance installations.')]
 const school='EE. PP. Sagrada Familia · Écija'
 const education:Entry[]=[
 item('Universidad Internacional de Andalucía','09/2024 – 06/2025','Máster en Profesorado (MAES) · Informática','Teacher training master’s · Computing','Nota media de 9/10. Trabajé la inclusión y la evaluación educativa y realicé las prácticas en el IES Juan de la Cierva de Vélez-Málaga.','Average grade of 9/10. I studied inclusion and assessment and completed my placement at IES Juan de la Cierva in Vélez-Málaga.'),
 item('Trinity College London','07/2024','Inglés B2','English B2','Certificación de inglés de nivel B2 del MCER.','English language certification at CEFR level B2.'),
 item('International House Bristol','05/2023 – 07/2023','Inmersión lingüística','English immersion','Hice una pausa profesional para estudiar ocho semanas en Bristol. Combiné inglés general por la mañana e intensivo por la tarde y conviví con una familia anfitriona hasta el 8 de julio.','I took a career break for eight weeks of general English in the morning and intensive classes in the afternoon, living with a host family until 8 July.'),
 item('Universidad de Córdoba','09/2017 – 06/2021','Grado en Ingeniería Informática · Computación','Computer engineering degree · Computing','Nota media de 7,28/10. Estudié algoritmos y programación orientada a objetos. Realicé prácticas extracurriculares en CTI.','Average grade of 7.28/10. I studied algorithms and object-oriented programming and completed an internship at CTI.'),
 item('Trinity College London','09/2020 – 10/2020','Inglés B1','English B1','Certificación de inglés de nivel B1, previa al B2 de 2024.','CEFR B1 qualification before my 2024 B2 certificate.'),
 item(school,'09/2015 – 06/2017','Técnico Superior en Sistemas Electrotécnicos y Automatizados','Higher vocational diploma in electrotechnical and automated systems','Matrícula de honor con una media de 9,5/10. Completé la formación en centros de trabajo en DELUX.','Graduated with honours and an average of 9.5/10. I completed workplace training at DELUX.'),
 item(school,'09/2013 – 06/2015','Bachillerato','Upper secondary education','Modalidad de Ciencias Tecnológicas en Écija.','Science and technology pathway in Écija.'),
 item('Colegio Nuestra Señora del Valle · Écija','09/2009 – 06/2013','ESO','Secondary education','Educación Secundaria Obligatoria previa al Bachillerato.','Compulsory secondary education before the science and technology pathway.'),
 item('Colegio Nuestra Señora del Valle · Écija','09/2002 – 06/2009','Educación Primaria','Primary education','Lectura, escritura, matemáticas, ciencias y ciencias sociales.','Reading, writing, mathematics, science and social studies.')]
 const courses:Entry[]=certs.map(([name,issuer,date,credential,englishTitle])=>{
   if(credential) return [
     es?name:englishTitle,
     issuer+' (UCAV) · '+(es?'Diciembre de 2026':'December 2026'),
     'I completed this 100-hour university course on dyslexia and received 4 ECTS credits. Credential ID: '+credential,
     'Certificado oficial de la UCAV que acredita la superación del curso universitario técnico de 100 horas y 4 créditos ECTS. ID de la credencial: '+credential
   ]
   const [,month,year]=date.match(/(\w+)\. de (\d+)/)??[]
   const en=date==='Vigente'?'Valid':(date.startsWith('Caducado')?'Expired ':'Issued ')+('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')['ene feb mar abr may jun jul ago sept oct nov dic'.split(' ').indexOf(month)]??month)+' '+year
   return [name,issuer,issuer+' · '+en,issuer+' · '+date]
 })
 return {EXPERIENCE:career,TEACHING:[teaching,dabo,ies],EDUCATION:education,COURSES:courses,VOLUNTEERING:[item('Hijas de la Caridad de San Vicente de Paúl','12/2010 – 01/2013','Voluntario · Lucha contra la pobreza','Volunteer · Poverty relief','Durante dos años y dos meses recogí alimentos en Carrefour, Mercadona, Día, San Enrique y Covirán y los distribuí en el Comedor Social de Triana, Sevilla.','For two years and two months I collected food at Carrefour, Mercadona, Día, San Enrique and Covirán and distributed it at the Triana community kitchen in Seville.')]}
}
const languages:Entry[]=[
 ['SPANISH','Native.','My first language and the language I use for teaching, explaining technical concepts and supporting vocational students.','Es mi lengua materna. La utilizo en la docencia para explicar conceptos técnicos y acompañar al alumnado de formación profesional.'],
 ['ENGLISH · B2','Trinity B2 · 2024. International English experience in Bristol.','My intensive course in Bristol gave me daily speaking practice. I use English to read technical documentation and follow developments in software engineering.','El intensivo de Bristol me permitió practicar la conversación a diario. Utilizo el inglés para consultar documentación técnica y seguir novedades de ingeniería de software.']
]
const skills:Entry[]=[
 ['C#','Altia · Balidea · innovAhead','Object-oriented application logic, data access and automated testing in the .NET ecosystem.','Lógica de aplicaciones orientada a objetos, acceso a datos y pruebas automatizadas en el ecosistema .NET.'],
 ['.NET','CTI · Altia · Balidea','Common runtime and libraries for building web services, desktop and cross-platform applications.','Entorno de ejecución y bibliotecas para desarrollar servicios web y aplicaciones de escritorio y multiplataforma.'],
 ['ASP.NET','Balidea','Server-side web development, handling requests and connecting ASPX pages with C# and SQL.','Desarrollo web del lado del servidor, gestión de peticiones y conexión de páginas ASPX con C# y SQL.'],
 ['SQL Server','Balidea','Relational storage, database queries and integration with .NET applications.','Almacenamiento relacional, consultas e integración con aplicaciones .NET.'],
 ['T-SQL','CTI · Balidea','Filtering, joining and aggregating related records in Microsoft SQL Server.','Filtrado, combinación y agregación de registros relacionados en Microsoft SQL Server.'],
 ['Entity Framework','CTI · Balidea','Mapping database tables to .NET objects and using LINQ to retrieve data.','Mapeo de tablas a objetos .NET y consultas mediante LINQ.'],
 ['Java','SPAI innova','Object-oriented development with classes, interfaces, collections and exception handling.','Desarrollo orientado a objetos con clases, interfaces, colecciones y gestión de excepciones.'],
 ['Java Swing','Java','Desktop interfaces with windows, layout managers, controls and event listeners.','Interfaces de escritorio con ventanas, gestores de diseño, controles y eventos.'],
 ['JavaScript','CTI','Browser interaction, form handling and asynchronous data updates using AJAX.','Interacción en el navegador, gestión de formularios y actualización asíncrona de datos mediante AJAX.'],
 ['HTML/CSS','CTI','Semantic document structure, styling and responsive layouts for different screen sizes.','Estructura semántica, estilos y diseños adaptados a distintos tamaños de pantalla.'],
 ['REST','Altia','Connecting applications to HTTP APIs, handling responses and exchanging structured data.','Conexión de aplicaciones con API HTTP, tratamiento de respuestas e intercambio de datos estructurados.'],
 ['XAML','Altia','Declarative views, controls and data binding for .NET interfaces.','Vistas declarativas, controles y enlace de datos en interfaces .NET.'],
 ['MAUI','Altia','Cross-platform applications sharing C# code and XAML views across devices.','Aplicaciones multiplataforma con código C# y vistas XAML compartidos entre dispositivos.'],
 ['Python','innovAhead','Scripts for automating repetitive tasks and transforming data.','Scripts para automatizar tareas repetitivas y transformar datos.'],
 ['MySQL','SQL','Designing tables, keys and relationships and querying data using joins.','Diseño de tablas, claves y relaciones y consulta de datos mediante combinaciones de tablas.'],
 ['Git','Altia','Version control, branches, review of changes and integration of contributions.','Control de versiones, ramas, revisión de cambios e integración de aportaciones.'],
 ['NUnit','Balidea','Structuring automated tests with fixtures, test cases and assertions in C#.','Organización de pruebas automatizadas mediante casos de prueba, preparación del entorno y aserciones en C#.'],
 ['xUnit','Balidea','Checking .NET behaviour with individual tests and parameterised examples.','Comprobación de comportamientos en .NET mediante pruebas individuales y ejemplos parametrizados.'],
 ['Azure','innovAhead','Cloud services for hosting and operating applications in a .NET environment.','Servicios en la nube para alojar y operar aplicaciones en un entorno .NET.'],
 ['Scrum','Agile','Organising iterative development around sprint goals, planning, reviews and retrospectives.','Organización del desarrollo iterativo mediante objetivos de sprint, planificación, revisiones y retrospectivas.'],
 ['Kanban','Agile','Visualising workflow, limiting work in progress and spotting bottlenecks.','Visualización del flujo de trabajo, límites al trabajo en curso y detección de cuellos de botella.']
]
export function Resume({tab}:{tab:string}){
 const es=useLanguage()==='es'
 const [detail,choose]=useState<Entry|null>(null)
 const modal=useRef<HTMLDialogElement>(null)
 useEffect(()=>{if(detail)modal.current?.showModal()},[detail])
 const entries=({...records(es),LANGUAGES:languages,SKILLS:skills} as Record<string,Entry[]>)[tab]
 if(!entries)return null
 return <><div className={'cv-items '+(tab==='SKILLS'?'tech':'')}>
 {entries.map(row=><button type="button" aria-haspopup="dialog" key={row[0]+row[1]} onClick={()=>choose(row)}>
 <span>{tab==='SKILLS'&&<i aria-hidden className={'techicon fa fa-'+(({Java:'coffee',Python:'terminal',Git:'git',Azure:'cloud',JavaScript:'code','HTML/CSS':'html5',MySQL:'database','SQL Server':'database','T-SQL':'database',NUnit:'check-square',xUnit:'check-square',Scrum:'users',Kanban:'columns'} as Record<string,string>)[row[0]]||'code')}/>}<b>{tr(row[0])}</b>{tab!=='SKILLS'&&<small>{tr(row[1])}</small>}</span><span aria-hidden>›</span>
 </button>)}</div>
 {detail&&<dialog className="award-detail cv-detail" ref={modal} aria-labelledby="entry-name" onClose={()=>choose(null)} onClick={e=>{
 const r=e.currentTarget.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close()
 }}>
 <button className="close" aria-label={tr("Close")} onClick={()=>modal.current?.close()}>×</button>
 <strong>{tr(tab)}</strong><h3 id="entry-name">{tr(detail[0])}</h3>
 <div>{tr(detail[1])}</div><p>{detail[es?3:2]}</p>
 </dialog>}</>
}
