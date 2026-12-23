import {useEffect,useRef} from 'react'
import {tr,useLanguage} from './Language'

// Evidence from the education and experience timeline. Where a first
// learning date isn't known, show where the skill was put into practice.
const notes:Record<string,[string,string,string]>={
 "C# / .NET":["Building applications with typed objects, reusable services and automated tests.","Desarrollo de aplicaciones con objetos tipados, servicios reutilizables y pruebas automatizadas.","CTI · innovAhead · Altia · Balidea"],
 "ASP.NET / MVC":["Separating business rules, page rendering and request handling in web applications.","Separación de reglas de negocio, vistas y gestión de peticiones en aplicaciones web.","innovAhead · Balidea"],
 "Java / Python":["Developing applications in Java and automating repetitive tasks with Python scripts.","Desarrollo de aplicaciones en Java y automatización de tareas repetitivas con scripts de Python.","Java → SPAI innova · Python → innovAhead"],
 "REST / Microservices":["Connecting independent services through HTTP APIs and exchanging structured data.","Integración de servicios independientes mediante API HTTP e intercambio de datos estructurados.","innovAhead · Altia"],
 "SQL Server / T-SQL":["Joining tables, filtering records and summarising data with SQL queries.","Consultas SQL para combinar tablas, filtrar registros y resumir datos.","CTI · Balidea"],
 "Entity Framework / LINQ":["Mapping tables to C# objects and querying them with strongly typed expressions.","Mapeo de tablas a objetos de C# y consultas con expresiones tipadas.","CTI · Balidea"],
 "MySQL":["Creating relational tables, choosing keys and querying linked records.","Creación de tablas relacionales, elección de claves y consulta de registros relacionados.","DATABASE LAB"],
 "Data modelling":["Turning real-world requirements into entities, relationships and integrity constraints.","Conversión de requisitos reales en entidades, relaciones y restricciones de integridad.","DATABASE LAB · ITEC"],
 "HTML / CSS":["Structuring accessible pages and adapting layouts to different screen sizes.","Estructuración de páginas accesibles y adaptación del diseño a distintos tamaños de pantalla.","CTI · ITEC"],
 "JavaScript / AJAX":["Responding to browser events and updating page content without reloading.","Gestión de eventos del navegador y actualización de contenido sin recargar la página.","CTI"],
 "Client-side Web":["Managing form inputs, browser state and communication with a server.","Gestión de formularios, estado del navegador y comunicación con el servidor.","CTI"],
 "Web Interface Design":["Organising content with clear typography, spacing and visual feedback.","Organización de contenido mediante tipografía, espaciado y respuestas visuales claras.","Felipe's Archipelago"],
 "Programming / Databases":["Teaching how to design algorithms, write code and store application data.","Enseñanza del diseño de algoritmos, la programación y la persistencia de datos.","ITEC · DAW"],
 "Systems / Markup":["Explaining computing environments and how to represent structured documents.","Enseñanza de entornos informáticos y de la representación de documentos estructurados.","ITEC · DAW"],
 "Tutoring / Assessment":["Tracking student progress and giving feedback on practical assignments.","Seguimiento del progreso del alumnado y orientación sobre los trabajos prácticos.","ITEC · 1º DAW"],
 "Cybersecurity / Digitalization":["Teaching safe digital habits and the use of digital tools in professional settings.","Formación en hábitos digitales seguros y uso profesional de herramientas digitales.","Dabo · ITEC"]
}
export function Competence({name,close}:{name:string,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const es=useLanguage()==='es'
 const [en,spanish,where]=notes[name]
 useEffect(()=>{ref.current?.showModal()},[])
 return <dialog className="award-detail" ref={ref} aria-labelledby="competence" onClose={close} onClick={e=>{
 const r=e.currentTarget.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close()
 }}>
 <button className="close" aria-label={tr("Close")} onClick={()=>ref.current?.close()}>×</button>
 <strong>{es?'HABILIDAD':'SKILL'}</strong>
 <h3 id="competence">{tr(name)}</h3><p>{es?spanish:en}</p>
 <h4>{es?'Formación y práctica':'Training & practice'}</h4><p>{tr(where)}</p>
 </dialog>
}
