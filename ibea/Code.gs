// IBEA Formação — inicializador de banco privado. Não publicar como aplicativo web ainda.
function configurarIBEA() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const props = PropertiesService.getScriptProperties();
    const folder = DriveApp.getFolderById('1p3s7cV0NYClpRf6oCOqrqTYI1RlqI6--');
    const id = props.getProperty('IBEA_DB_ID');
    const db = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('IBEA Formação — Banco de Dados');
    if (!id) { props.setProperty('IBEA_DB_ID', db.getId()); DriveApp.getFileById(db.getId()).moveTo(folder); }
    const schema = {
      Usuarios:['id','email','perfil','status','criado_em'],
      Alunos:['id','usuario_id','nome','telefone','criado_em'],
      Professores:['id','usuario_id','nome','status'],
      Oficinas:['id','nome','descricao','gratuita','status'],
      Turmas:['id','oficina_id','turno','dia','horario','duracao_min','vagas','professor_id','status'],
      Matriculas:['id','aluno_id','turma_id','status','data'],
      Frequencia:['id','matricula_id','data','situacao','professor_id'],
      ListaEspera:['id','aluno_id','turma_id','data','status','convocado_em'],
      Desligamentos:['id','matricula_id','motivo','responsavel_id','data'],
      Notificacoes:['id','usuario_id','mensagem','status','data'],
      Configuracoes:['chave','valor'],
      Auditoria:['id','usuario_id','acao','data']
    };
    Object.keys(schema).forEach(name=>{
      const s=db.getSheetByName(name)||db.insertSheet(name);
      if(s.getLastRow()===0){s.appendRow(schema[name]);s.setFrozenRows(1);s.getRange(1,1,1,schema[name].length).setBackground('#18343d').setFontColor('#ffffff').setFontWeight('bold');}
    });
    const seed=(name,rows)=>{const s=db.getSheetByName(name);if(s.getLastRow()===1)s.getRange(2,1,rows.length,rows[0].length).setValues(rows);};
    seed('Oficinas',[['DB01','Dança Brasílica','Introdução à metodologia Brasílica',true,'planejada']]);
    seed('Turmas',[['T01','DB01','Manhã','Sábado','',100,15,'','planejada'],['T02','DB01','Tarde','Sábado','',100,15,'','planejada']]);
    seed('Configuracoes',[['faltas_injustificadas_mes',3],['inscricoes_abertas',false],['gratuidade',true]]);
    db.getSheets().filter(s=>!schema[s.getName()]&&s.getLastRow()===0).forEach(s=>db.deleteSheet(s));
    console.log(db.getUrl());
    return db.getUrl();
  } finally {lock.releaseLock();}
}
