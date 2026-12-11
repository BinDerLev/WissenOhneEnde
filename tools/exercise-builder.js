let catalog={version:1,topics:[]},selected=null,previewQuestionIndex=0,cleanSnapshot='',editorRevision=0,unsavedCopy=false;
const previewAttempts=new Map();
const $=id=>document.getElementById(id);
const builderOrigin='http://127.0.0.1:4178';
function apiUrl(path){return `${location.port==='63342'?builderOrigin:''}${path}`}
function failureMessage(error){return error instanceof TypeError?`Der Builder-Server ist nicht erreichbar. Starte ihn mit „node tools/exercise-builder-server.cjs“ und öffne ${builderOrigin}/exercise-builder.html.`:(error.message||'Unbekannter Fehler')}
async function load(){const r=await fetch(apiUrl('/api/exercises'));if(!r.ok)throw Error('Katalog konnte nicht geladen werden');catalog=await r.json();renderTopics();}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderTopics(){const el=$('topic-list');el.innerHTML=catalog.topics.map((t,i)=>`<button class="topic-item ${selected===i?'active':''}" data-index="${i}" type="button"><strong>${esc(t.title)}</strong><br><small>${esc(t.subject)} · Klasse ${t.grade} · ${t.questions.length} Aufgaben</small></button>`).join('')||'<p>Noch keine Themen.</p>';el.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{if(confirmDiscardChanges())edit(+b.dataset.index)});}
function blankQuestion(){return {text:'',answer:'',options:[],hint:'',solution:'',modelText:''}}
function formSnapshot(){return JSON.stringify({subject:$('subject').value,grade:$('grade').value,title:$('title').value,description:$('description').value,explanation:$('explanation').value,questions:[...$('questions').children].map(el=>Object.fromEntries(['text','kind','answer','options','hint','solution','modelText'].map(name=>[name,el.querySelector(`[name="${name}"]`).value])))})}
function markClean(){cleanSnapshot=formSnapshot();unsavedCopy=false}
function hasUnsavedChanges(){return unsavedCopy||formSnapshot()!==cleanSnapshot}
function confirmDiscardChanges(){return !hasUnsavedChanges()||confirm('Du hast ungespeicherte Änderungen. Wirklich verwerfen?')}
function newTopic(checkChanges=true){if(checkChanges&&!confirmDiscardChanges())return;editorRevision+=1;selected=null;unsavedCopy=false;$('editor-title').textContent='Neues Thema';$('subject').value='english';$('grade').value='3';$('title').value='';$('description').value='';$('explanation').value='';$('questions').innerHTML='';$('delete-topic').hidden=true;$('duplicate-topic').hidden=true;renderTopics();addQuestion(blankQuestion());markClean()}
function fillEditor(topic){$('subject').value=topic.subject;$('grade').value=String(topic.grade);$('title').value=topic.title;$('description').value=topic.description||'';$('explanation').value=topic.explanation||'';$('questions').innerHTML='';(topic.questions||[]).forEach(question=>addQuestion(question))}
function edit(i){editorRevision+=1;selected=i;const t=catalog.topics[i];$('editor-title').textContent='Thema bearbeiten';fillEditor(t);$('delete-topic').hidden=false;$('duplicate-topic').hidden=false;renderTopics();markClean()}
function duplicateTopic(){if(selected===null)return;const copy=LernLaborExerciseBuilder.duplicateTopicDraft(collect());editorRevision+=1;selected=null;unsavedCopy=true;$('editor-title').textContent='Thema duplizieren';fillEditor(copy);$('delete-topic').hidden=true;$('duplicate-topic').hidden=true;renderTopics();show('Kopie erstellt. Änderungen werden erst beim Speichern übernommen.')}
function questionValues(el){
  const kind=el.querySelector('[name="kind"]').value;
  const values=Object.fromEntries(['text','answer','hint','solution','modelText'].map(name=>[name,el.querySelector(`[name="${name}"]`).value]));
  if(kind==='choice')values.options=el.querySelector('[name="options"]').value.split('\n').map(option=>option.trim()).filter(Boolean);
  return values;
}
function addQuestion(q=blankQuestion(),insertAfter=null){
  const i=$('questions').children.length;
  const choice=q.options?.length>0;
  const el=document.createElement('div');
  el.className='question-card';
  el.innerHTML=`<div class="question-card-header"><label class="question-select"><input type="checkbox" name="select-question" aria-label="Aufgabe auswählen"><strong>Aufgabe ${i+1}</strong></label><div class="question-card-actions"><button type="button" data-up aria-label="Aufgabe nach oben verschieben">↑ Hoch</button><button type="button" data-down aria-label="Aufgabe nach unten verschieben">↓ Runter</button><button type="button" data-duplicate>Duplizieren</button><button type="button" data-remove>Entfernen</button></div></div><div class="question-card-grid"><label class="full">Frage oder Aufgabe<input name="text" maxlength="600" value="${esc(q.text)}"></label><label>Antworttyp<select name="kind"><option value="choice" ${choice?'selected':''}>Multiple Choice</option><option value="free" ${!choice?'selected':''}>Freie Eingabe</option></select></label><label>Richtige Antwort<input name="answer" value="${esc(q.answer)}"></label><label class="full choices-label">Antwortoptionen – eine pro Zeile<textarea name="options" rows="4">${esc((q.options||[]).join('\n'))}</textarea></label><label>Tipp<input name="hint" maxlength="600" value="${esc(q.hint||'')}"></label><label>Lösung oder Muster<input name="solution" maxlength="600" value="${esc(q.solution||'')}"></label><label class="full">Englischer Vorlese-/Modelltext (optional)<div class="model-text-row"><input name="modelText" maxlength="2000" value="${esc(q.modelText||'')}" placeholder="Wird bei Englisch aus der richtigen Antwort erzeugt"><button type="button" data-generate-model>Aus Antwort erzeugen</button></div></label></div>`;
  if(insertAfter)insertAfter.after(el);else $('questions').append(el);
  el.querySelector('[data-duplicate]').onclick=()=>{
    const duplicate=addQuestion(LernLaborExerciseBuilder.duplicateQuestion(questionValues(el)),el);
    renumber();updateBulkActions();duplicate.querySelector('[name="text"]').focus();show('Aufgabe dupliziert. Noch nicht gespeichert.');
  };
  el.querySelector('[data-remove]').onclick=()=>{el.remove();renumber();updateBulkActions();refreshPreview()};
  el.querySelector('[data-up]').onclick=()=>moveCard(el,-1);
  el.querySelector('[data-down]').onclick=()=>moveCard(el,1);
  el.querySelector('[name="select-question"]').onchange=updateBulkActions;
  el.querySelector('[name=kind]').onchange=e=>syncChoice(el,e.target.value);
  const modelText=el.querySelector('[name="modelText"]');
  const answer=el.querySelector('[name="answer"]');
  if(!modelText.value&&$('subject').value==='english'){
    modelText.value=answer.value;
    modelText.dataset.generated=answer.value?'true':'false';
  }
  answer.addEventListener('input',()=>{
    if($('subject').value==='english'&&(modelText.dataset.generated==='true'||!modelText.value.trim())){
      modelText.value=answer.value;
      modelText.dataset.generated=answer.value?'true':'false';
    }
  });
  el.querySelector('[name="text"]').addEventListener('input',()=>{
    if($('subject').value==='english'&&!answer.value.trim()&&(modelText.dataset.generated==='true'||!modelText.value.trim())){
      modelText.value=el.querySelector('[name="text"]').value;
      modelText.dataset.generated=modelText.value?'true':'false';
    }
  });
  modelText.addEventListener('input',()=>{modelText.dataset.generated='false'});
  el.querySelector('[data-generate-model]').onclick=()=>{
    const generated=answer.value.trim()||el.querySelector('[name="text"]').value.trim();
    modelText.value=generated;
    modelText.dataset.generated=generated?'true':'false';
    modelText.focus();
    show(generated?'Vorlese-/Modelltext wurde aus Antwort oder Aufgabe erzeugt.':'Bitte zuerst eine Aufgabe oder richtige Antwort eingeben.');
  };
  syncChoice(el,choice?'choice':'free');renumber();updateBulkActions();refreshPreview();
  return el;
}
function renumber(){
  [...$('questions').children].forEach((el,i)=>{
    el.querySelector('.question-card-header strong').textContent=`Aufgabe ${i+1}`;
    el.querySelector('[data-up]').disabled=i===0;
    el.querySelector('[data-down]').disabled=i===$('questions').children.length-1;
  });
}
function moveCard(el,direction){
  const cards=[...$('questions').children];
  const index=cards.indexOf(el);
  const reordered=LernLaborExerciseBuilder.moveQuestion(cards,index,direction);
  if(reordered===cards)return;
  $('questions').replaceChildren(...reordered);renumber();updateBulkActions();refreshPreview();show('Aufgabenreihenfolge geändert. Noch nicht gespeichert.');
}
function updateBulkActions(){
  const selected=[...$('questions').querySelectorAll('[name="select-question"]')].filter(input=>input.checked);
  $('selected-count').textContent=`${selected.length} Aufgabe${selected.length===1?'':'n'} ausgewählt`;
  $('bulk-actions').hidden=selected.length===0;
}
function selectedQuestionIndexes(){
  return [...$('questions').children].map((el,index)=>el.querySelector('[name="select-question"]').checked?index:-1).filter(index=>index>=0);
}
function duplicateSelected(){
  const indexes=selectedQuestionIndexes();
  if(!indexes.length)return;
  const values=[...$('questions').children].map(questionValues);
  const duplicated=LernLaborExerciseBuilder.duplicateSelectedQuestions(values,indexes);
  $('questions').innerHTML='';
  duplicated.forEach(question=>addQuestion(question));
  renumber();updateBulkActions();refreshPreview();show(`${indexes.length} Aufgabe${indexes.length===1?'':'n'} dupliziert. Noch nicht gespeichert.`);
}
function deleteSelected(){
  const indexes=selectedQuestionIndexes();
  if(!indexes.length)return;
  if(!confirm(`${indexes.length} ausgewählte Aufgabe${indexes.length===1?'':'n'} wirklich löschen?`))return;
  const selectedSet=new Set(indexes);
  [...$('questions').children].forEach((el,index)=>{if(selectedSet.has(index))el.remove()});
  renumber();updateBulkActions();refreshPreview();show(`${indexes.length} Aufgabe${indexes.length===1?'':'n'} gelöscht. Noch nicht gespeichert.`);
}
function insertPastedQuestions(){
  const questions=LernLaborExerciseBuilder.parseBulkQuestions($('bulk-paste-text').value);
  if(!questions.length){show('Bitte mindestens eine Aufgabenzeile eingeben.');return}
  questions.forEach(question=>addQuestion(question));
  $('bulk-paste-text').value='';$('bulk-paste').hidden=true;$('paste-questions').setAttribute('aria-expanded','false');
  renumber();updateBulkActions();refreshPreview();show(`${questions.length} Aufgaben eingefügt. Richtige Antworten sind noch leer.`);
}
function syncChoice(el,kind){el.querySelector('.choices-label').hidden=kind==='free'}
function collect(){const subject=$('subject').value,grade=Number($('grade').value);const id=`custom:${subject}:${grade}:${(selected!==null?catalog.topics[selected].id.split(':').pop():Date.now().toString(36))}`;const questions=[...$('questions').children].map(el=>{const v=n=>el.querySelector(`[name="${n}"]`).value.trim();const kind=v('kind');const options=v('options').split('\n').map(s=>s.trim()).filter(Boolean);const rawAnswer=v('answer');const answer=subject==='math'&&/^[-+]?\d+(?:[,.]\d+)?$/.test(rawAnswer)?Number(rawAnswer.replace(',','.')):rawAnswer;const choiceOptions=kind==='choice'?[...new Set([String(answer),...options])]:undefined;return {text:v('text'),answer,options:choiceOptions,hint:v('hint'),solution:v('solution'),modelText:v('modelText')||undefined}});return {id,title:$('title').value.trim(),subject,grade,skill:'custom',icon:'✎',description:$('description').value.trim(),explanation:$('explanation').value.trim(),difficulty:'medium',questions}}
function showTopicError(error){show(error.message);if(error.field){const question=$('questions').children[error.questionIndex];(question?question.querySelector(`[name="${error.field}"]`):$(`${error.field}`))?.focus()}}
async function save(){const topic=collect();const error=LernLaborExerciseBuilder.validateTopic(topic);if(error)return showTopicError(error);const nextCatalog={...catalog,topics:catalog.topics.map(t=>({...t}))};if(selected===null)nextCatalog.topics.push(topic);else nextCatalog.topics[selected]=topic;const submittedSnapshot=formSnapshot(),submittedRevision=editorRevision;const r=await fetch(apiUrl('/api/exercises'),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(nextCatalog)});if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(d.error||'Speichern fehlgeschlagen')}catalog=await r.json();const savedIndex=catalog.topics.findIndex(t=>t.id===topic.id);if(editorRevision===submittedRevision){selected=savedIndex;renderTopics();if(formSnapshot()===submittedSnapshot){edit(selected);show('Gespeichert. Die App wird beim nächsten Laden aktualisiert.')}else{cleanSnapshot=submittedSnapshot;show('Der Stand wurde gespeichert. Weitere Änderungen während des Speicherns sind noch ungespeichert.')}}else{renderTopics();show('Thema gespeichert. Deine aktuelle Ansicht wurde nicht verändert.')}}
function renderPreviewQuestion(topic){
  const preview=$('preview');
  const question=topic.questions[previewQuestionIndex];
  const questionCount=topic.questions.length;
  const attempt=previewAttempts.get(previewQuestionIndex)||{correct:false,message:'',lastAnswer:''};
  const options=question.options?.length
    ? `<div class="options-list" role="group" aria-label="Wähle deine Antwort">${question.options.map((option,index)=>{const choice=String(option),isCorrect=choice===String(question.answer),isMistake=!attempt.correct&&choice===attempt.lastAnswer;return `<button class="option-button${attempt.correct&&isCorrect?' is-correct':''}${isMistake?' is-mistake':''}" type="button" data-answer="${esc(choice)}" ${attempt.correct?'disabled':''}><span class="option-letter" aria-hidden="true">${String.fromCharCode(65+index)}</span><span class="option-text">${esc(choice)}</span><span class="option-status" aria-hidden="true">${attempt.correct&&isCorrect?'✓':isMistake?'↻':'→'}</span></button>`}).join('')}</div>`
    : `<form class="answer-form"><label class="sr-only" for="preview-answer">Deine Antwort</label><input class="answer-input" id="preview-answer" type="text" inputmode="${topic.subject==='math'?'decimal':'text'}" placeholder="Deine Antwort" required ${attempt.correct?'disabled':''}><button class="primary-button" type="submit" ${attempt.correct?'disabled':''}>Prüfen</button></form>`;
  preview.innerHTML=`<div class="preview-toolbar"><p>${esc(topic.title)}</p><div class="preview-progress-wrap"><span>Aufgabe ${previewQuestionIndex+1} von ${questionCount}</span><div class="preview-progress" aria-hidden="true">${topic.questions.map((_,index)=>`<span class="${index===previewQuestionIndex?'active':''}"></span>`).join('')}</div></div></div><article class="exercise-card"><div class="exercise-prompt"><h2 class="question">${esc(question.text)}</h2>${question.modelText?`<div class="english-audio"><button class="secondary-button" type="button" data-speak-model>▶ Vorlesen / nachsprechen</button><p class="section-copy">Der Browser liest den Modelltext vor. Deine Aussprache wird nicht automatisch bewertet.</p></div>`:''}</div><div class="exercise-answer"><h2 class="answer-title">${question.options?.length?'Wähle deine Antwort':'Gib deine Antwort ein'}</h2>${options}<p class="feedback${attempt.correct?' correct':attempt.message?' incorrect':''}" role="status">${esc(attempt.message)}</p></div></article><div class="exercise-actions">${question.hint?'<button class="hint-button" type="button" data-hint-toggle>Tipp anzeigen</button>':''}<div class="preview-navigation"><button class="preview-step" type="button" data-step="-1" ${previewQuestionIndex===0?'disabled':''}>← Vorherige</button><button class="preview-step" type="button" data-step="1" ${previewQuestionIndex===questionCount-1?'disabled':''}>Nächste →</button></div>${question.hint?`<p class="preview-hint" hidden>${esc(question.hint)}</p>`:''}</div>`;
  const submitAnswer=answer=>{
    const normalize=topic.subject==='english'?LernLessonSession.normalizeEnglishAnswer:value=>String(value).toLocaleLowerCase('de-DE');
    const result=LernLessonSession.matchesAnswer(question,String(answer),normalize);
    if(!result.valid)return;
    const {correct}=result;
    const message=correct?'Richtig!':question.options?.length?'Noch nicht ganz. Versuch es noch einmal.':'Noch nicht ganz. Prüfe deine Antwort und versuche es erneut.';
    previewAttempts.set(previewQuestionIndex,{correct,message,lastAnswer:correct?'':String(answer)});
    renderPreviewQuestion(topic);
  };
  preview.querySelectorAll('[data-answer]').forEach(button=>button.onclick=()=>submitAnswer(button.dataset.answer));
  preview.querySelector('.answer-form')?.addEventListener('submit',event=>{
    event.preventDefault();
    const input=preview.querySelector('.answer-input');
    if(input.value.trim())submitAnswer(input.value);
    else input.focus();
  });
  preview.querySelector('[data-speak-model]')?.addEventListener('click',()=>{
    if(!('speechSynthesis' in window)){show('Die Sprachausgabe wird von diesem Browser nicht unterstützt.');return}
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(question.modelText);
    utterance.lang='en-US';
    window.speechSynthesis.speak(utterance);
  });
  preview.querySelector('[data-hint-toggle]')?.addEventListener('click',event=>{
    const hint=preview.querySelector('.preview-hint');
    hint.hidden=!hint.hidden;
    event.currentTarget.textContent=hint.hidden?'Tipp anzeigen':'Tipp ausblenden';
  });
  preview.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{
    previewQuestionIndex+=Number(button.dataset.step);
    renderPreviewQuestion(topic);
  });
}
function refreshPreview(){
  const preview=$('preview');
  if(preview.hidden)return;
  const topic=collect();
  const error=LernLaborExerciseBuilder.validateTopic(topic);
  if(error){
    previewAttempts.clear();
    preview.hidden=false;
    preview.innerHTML=`<p class="preview-validation" role="status">Vorschau wird aktualisiert, sobald die Eingaben gültig sind. ${esc(error.message)}</p>`;
    return;
  }
  previewQuestionIndex=Math.min(previewQuestionIndex,topic.questions.length-1);
  previewAttempts.clear();
  preview.dataset.topicTitle=topic.title;
  renderPreviewQuestion(topic);
}
function previewTopic(){
  const topic=collect();
  const error=LernLaborExerciseBuilder.validateTopic(topic);
  if(error)return showTopicError(error);
  const preview=$('preview');
  preview.hidden=false;
  previewQuestionIndex=Math.min(previewQuestionIndex,topic.questions.length-1);
  previewAttempts.clear();
  preview.dataset.topicTitle=topic.title;
  renderPreviewQuestion(topic);
  show('Vorschau aktualisiert.');
}
function show(text){$('message').textContent=text}
function exportCatalog(){
  let exportCatalog=catalog;
  if(hasUnsavedChanges()){
    const topic=collect();
    const error=LernLaborExerciseBuilder.validateTopic(topic);
    if(error)return showTopicError(error);
    exportCatalog={...catalog,topics:catalog.topics.map((saved,index)=>index===selected?topic:saved)};
    if(selected===null)exportCatalog.topics.push(topic);
  }
  const blob=new Blob([JSON.stringify(exportCatalog,null,2)+'\n'],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download=`lernlabor-uebungen-${new Date().toISOString().slice(0,10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  show(`${exportCatalog.topics.length} Themen als JSON exportiert${hasUnsavedChanges()?' (einschließlich ungespeicherter Änderungen)':''}.`);
}
function validateImportedCatalog(imported){
  if(imported?.version!==1||!Array.isArray(imported.topics)) throw Error('Die Datei ist kein gültiger LernLabor-Übungskatalog.');
  const ids=new Set();
  for(const topic of imported.topics){
    if(!topic?.id||ids.has(topic.id)) throw Error('Die Datei enthält doppelte oder ungültige Themen-ID.');
    ids.add(topic.id);
    if(!['math','german','english'].includes(topic.subject)||!Number.isInteger(topic.grade)||topic.grade<1||topic.grade>6||!topic.title?.trim()||!topic.explanation?.trim()||!Array.isArray(topic.questions)||!topic.questions.length) throw Error(`Ungültiges Thema: ${topic.title||'Ohne Titel'}`);
    for(const question of topic.questions){
      if(!question?.text?.trim()||question.answer===undefined||question.answer===null||String(question.answer).trim()==='') throw Error(`Ungültige Aufgabe in „${topic.title||'Ohne Titel'}“.`);
      if(question.options!==undefined){
        if(!Array.isArray(question.options)||question.options.length<2||!question.options.map(String).includes(String(question.answer))) throw Error(`Ungültige Antwortoptionen in „${topic.title||'Ohne Titel'}“.`);
      }
    }
  }
}
async function importCatalog(file){
  if(!file)return;
  let imported;
  try{imported=JSON.parse(await file.text())}catch{show('Die Datei enthält kein gültiges JSON.');return}
  try{validateImportedCatalog(imported)}catch(error){show(error.message);return}
  const discardNotice=hasUnsavedChanges()?' Ungespeicherte Änderungen werden ebenfalls verworfen.':'';
  if(!confirm(`Sollen alle vorhandenen Themen durch die importierte Datei ersetzt werden?${discardNotice}`))return;
  const response=await fetch(apiUrl('/api/exercises'),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(imported)});
  if(!response.ok){const data=await response.json().catch(()=>({}));throw Error(data.error||'Import fehlgeschlagen')}
  catalog=await response.json();selected=null;renderTopics();newTopic(false);show(`${catalog.topics.length} Themen importiert und gespeichert.`);
}
$('subject').addEventListener('change',()=>{
  if($('subject').value!=='english')return;
  [...$('questions').children].forEach(el=>{
    const modelText=el.querySelector('[name="modelText"]');
    if(!modelText.value.trim()){
      const answer=el.querySelector('[name="answer"]').value.trim();
      const text=el.querySelector('[name="text"]').value.trim();
      modelText.value=answer||text;
      modelText.dataset.generated=modelText.value?'true':'false';
    }
  });
  refreshPreview();
});
$('preview-topic').onclick=previewTopic;
$('editor').addEventListener('input',event=>{if(!event.target.closest('#preview'))refreshPreview()});
$('editor').addEventListener('change',event=>{if(!event.target.closest('#preview'))refreshPreview()});
$('duplicate-topic').onclick=duplicateTopic;
$('export-catalog').onclick=exportCatalog;
$('import-catalog').onclick=()=>$('import-file').click();
$('new-topic').onclick=()=>newTopic();$('add-question').onclick=()=>addQuestion();$('duplicate-selected').onclick=duplicateSelected;$('delete-selected').onclick=deleteSelected;$('paste-questions').onclick=()=>{$('bulk-paste').hidden=!$('bulk-paste').hidden;$('paste-questions').setAttribute('aria-expanded',String(!$('bulk-paste').hidden));if(!$('bulk-paste').hidden)$('bulk-paste-text').focus()};$('cancel-paste').onclick=()=>{$('bulk-paste').hidden=true;$('bulk-paste-text').value='';$('paste-questions').setAttribute('aria-expanded','false')};$('insert-paste').onclick=insertPastedQuestions;$('save-topic').onclick=()=>save().catch(error=>show(failureMessage(error)));$('delete-topic').onclick=()=>{const discardNotice=hasUnsavedChanges()?' Ungespeicherte Änderungen werden ebenfalls verworfen.':'';if(selected!==null&&confirm(`Dieses Thema wirklich löschen?${discardNotice}`)){const nextCatalog={...catalog,topics:catalog.topics.filter((_,index)=>index!==selected)};fetch(apiUrl('/api/exercises'),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(nextCatalog)}).then(r=>r.ok?r.json():r.json().catch(()=>({})).then(d=>Promise.reject(Error(d.error||'Löschen fehlgeschlagen')))).then(data=>{catalog=data;newTopic(false);show('Thema gelöscht.')}).catch(error=>show(failureMessage(error)))}};
window.addEventListener('beforeunload',event=>{if(hasUnsavedChanges()){event.preventDefault();event.returnValue=''}});
$('import-file').addEventListener('change',event=>{const file=event.target.files[0];importCatalog(file).catch(error=>show(failureMessage(error))).finally(()=>{event.target.value=''})});
load().then(()=>newTopic(false)).catch(error=>show(failureMessage(error)));
