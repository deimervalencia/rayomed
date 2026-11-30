/** RayoMed prototype domain — no real medical, fiscal, or identity operations. */
export const TENANTS = Object.freeze([
  {id:'aurora',slug:'aurora',name:'Aurora Cirugía y Estética',short:'Aurora',type:'Cirugía plástica',city:'Cali',plan:'Profesional',color:'#357a66',currency:'COP',modules:['dashboard','agenda','leads','patients','preconsult','quotes','clinical','billing','inbox','automations','reports','integrations','settings','audit']},
  {id:'vital',slug:'vital',name:'Movimiento Vital Fisioterapia',short:'Movimiento Vital',type:'Fisioterapia',city:'Bogotá',plan:'Equipo',color:'#bf8164',currency:'COP',modules:['dashboard','agenda','leads','patients','preconsult','quotes','packages','clinical','billing','inbox','automations','reports','integrations','settings','audit']},
  {id:'podo',slug:'podo',name:'PodoCentro Integral',short:'PodoCentro',type:'Podología',city:'Medellín',plan:'Esencial',color:'#6488a5',currency:'COP',modules:['dashboard','agenda','leads','patients','preconsult','quotes','packages','clinical','billing','inbox','automations','reports','integrations','settings','audit']},
]);
export const ACCOUNTS = Object.freeze([
  {id:'sys',name:'Operadora SaaS',email:'plataforma@rayomed.example.test',role:'platform_admin',tenantId:null,title:'Control de plataforma'},
  {id:'aur-own',name:'Camila Torres',email:'admin@aurora.example.test',role:'owner',tenantId:'aurora',title:'Administración del consultorio'},
  {id:'aur-doc',name:'Dra. Laura Vega',email:'medico@aurora.example.test',role:'doctor',tenantId:'aurora',title:'Especialista en cirugía'},
  {id:'aur-rec',name:'Daniela Ruiz',email:'recepcion@aurora.example.test',role:'reception',tenantId:'aurora',title:'Recepción y agenda'},
  {id:'aur-sales',name:'Martín Rojas',email:'comercial@aurora.example.test',role:'sales',tenantId:'aurora',title:'Asesor comercial'},
  {id:'aur-fin',name:'Sofía Muñoz',email:'finanzas@aurora.example.test',role:'finance',tenantId:'aurora',title:'Caja y facturación'},
  {id:'vit-own',name:'Natalia Cárdenas',email:'admin@vital.example.test',role:'owner',tenantId:'vital',title:'Administradora de centro'},
  {id:'vit-doc',name:'Dr. Andrés León',email:'medico@vital.example.test',role:'doctor',tenantId:'vital',title:'Fisioterapeuta'},
  {id:'vit-rec',name:'Paula Medina',email:'recepcion@vital.example.test',role:'reception',tenantId:'vital',title:'Recepción'},
  {id:'pod-own',name:'Juliana Pérez',email:'admin@podo.example.test',role:'owner',tenantId:'podo',title:'Propietaria'},
  {id:'pod-doc',name:'Dr. Nicolás Mora',email:'medico@podo.example.test',role:'doctor',tenantId:'podo',title:'Podólogo'},
]);
export const ROLE_LABELS={platform_admin:'Operador SaaS',owner:'Propietario',doctor:'Especialista',reception:'Recepción',sales:'Comercial',finance:'Caja y facturación'};
export const PERMISSIONS=Object.freeze({
  platform_admin:['platform.read'],
  owner:['dashboard.read','agenda.read','agenda.write','leads.read','leads.write','patients.basic','preconsult.status','quotes.read','quotes.write','packages.read','packages.write','billing.read','billing.write','inbox.read','automations.read','automations.write','reports.read','integrations.read','integrations.write','settings.read','settings.write','audit.read'],
  doctor:['dashboard.read','agenda.read','agenda.write','leads.read','patients.basic','patients.clinical','preconsult.status','preconsult.clinical','quotes.read','quotes.write','packages.read','packages.write','clinical.read','clinical.write','inbox.read','reports.read'],
  reception:['dashboard.read','agenda.read','agenda.write','leads.read','leads.write','patients.basic','preconsult.status','quotes.read','packages.read','packages.write','inbox.read'],
  sales:['dashboard.read','agenda.read','leads.read','leads.write','patients.basic','quotes.read','quotes.write','inbox.read','reports.read'],
  finance:['dashboard.read','agenda.read','patients.basic','quotes.read','packages.read','billing.read','billing.write','reports.read'],
});
export class DomainError extends Error {constructor(code,message){super(message);this.name='DomainError';this.code=code}}
export function authorize(user, permission, tenantId){
  if(!user)throw new DomainError('UNAUTHENTICATED','Inicia sesión para continuar.');
  if(user.role==='platform_admin'){
    if(permission!=='platform.read'||tenantId)throw new DomainError('FORBIDDEN','El operador de plataforma no puede consultar datos clínicos o comerciales del consultorio.');
    return true;
  }
  if(!user.tenantId||user.tenantId!==tenantId)throw new DomainError('TENANT_MISMATCH','Acceso denegado: la información pertenece a otra organización.');
  if(!PERMISSIONS[user.role]?.includes(permission))throw new DomainError('FORBIDDEN','Tu perfil no tiene permisos para esta operación.');
  return true;
}
export function safePatient(user, patient){authorize(user,'patients.basic',patient.tenantId);const {id,tenantId,name,code,phone,lastVisit,plan,status}=patient;const basic={id,tenantId,name,code,phone,lastVisit,plan,status};return PERMISSIONS[user.role]?.includes('patients.clinical')?{...basic,allergies:patient.allergies,observations:patient.observations,clinicalHistory:patient.clinicalHistory}:basic}
export const LEAD_STAGES=['Nuevo','Contactado','Valoración agendada','Cotizado','Ganado','Perdido'];
export function transitionLead(user, lead, next){authorize(user,'leads.write',lead.tenantId);const current=LEAD_STAGES.indexOf(lead.stage),target=LEAD_STAGES.indexOf(next);if(target===-1||current===-1||!(target===current+1||next==='Perdido'))throw new DomainError('INVALID_TRANSITION','El avance del prospecto debe respetar el flujo aprobado.');return {...lead,stage:next,updatedAt:new Date().toISOString()}}
export function scheduleAppointment(user, tenantId, appointments, details){authorize(user,'agenda.write',tenantId);const {date,time,doctor,patientId,type,room}=details;if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time)||!doctor||!patientId)throw new DomainError('VALIDATION','Completa fecha, hora, especialista y paciente.');if(appointments.some(x=>x.tenantId===tenantId&&x.date===date&&x.time===time&&x.status!=='Cancelada'&&(x.doctor===doctor||(room&&x.room===room))))throw new DomainError('CONFLICT','Ese profesional o recurso ya tiene una cita en el horario.');return {id:'a-'+crypto.randomUUID(),tenantId,date,time,doctor,patientId,type:type||'Valoración',room:room||'Consultorio 1',status:'Confirmada',origin:'RayoMed',sync:'Pendiente (simulado)'}}
export function updateAppointment(user,appt,next){authorize(user,'agenda.write',appt.tenantId);const allowed={Confirmada:['En sala','Cancelada'], 'En sala':['Atendida','No asistió'], 'Atendida':[], 'No asistió':[],Cancelada:[]};if(!allowed[appt.status]?.includes(next))throw new DomainError('INVALID_TRANSITION','Transición de estado no autorizada.');return {...appt,status:next}}
export function addClinicalNote(user,patient,note){authorize(user,'clinical.write',patient.tenantId);if(!PERMISSIONS[user.role].includes('patients.clinical'))throw new DomainError('FORBIDDEN','El acceso clínico está restringido.');const text=String(note||'').trim();if(text.length<12)throw new DomainError('VALIDATION','Escribe al menos 12 caracteres en la evolución de ejemplo.');return {id:'h-'+crypto.randomUUID(),tenantId:patient.tenantId,patientId:patient.id,author:user.name,text,signed:true,signedAt:new Date().toISOString(),source:'DEMO'} }
export function editClinicalNote(){throw new DomainError('IMMUTABLE','Una evolución firmada es inmutable. Registra una adenda, sin sobrescribir el original.')}
export function calculateQuote({items,adjustment=0}){const subtotal=items.reduce((sum,x)=>sum+Number(x.quantity||1)*Number(x.price||0),0);if(!Number.isFinite(subtotal)||subtotal<0||!Number.isFinite(Number(adjustment))||adjustment<0||adjustment>100)throw new DomainError('VALIDATION','Valores de cotización inválidos.');const discount=Math.round(subtotal*adjustment/100);return {subtotal,discount,total:subtotal-discount}}
export function validatePreconsult({consent,weight,height}){if(consent!==true)throw new DomainError('CONSENT_REQUIRED','La demostración requiere marcar el consentimiento antes de enviar.');const w=Number(weight),h=Number(height);if(!(w>0&&w<500&&h>0.5&&h<2.5))throw new DomainError('VALIDATION','Peso o estatura fuera del rango de demostración.');return Math.round((w/(h*h))*10)/10}
export const formatMoney=(v)=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(Number(v)||0);
export function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
