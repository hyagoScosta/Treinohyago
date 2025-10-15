// App: Meu treino semanal (dark theme)
// Uses localStorage for persistence.
// Structure: { days: [{id, title, exercises:[{id,name,sets,reps}]}] }

(() => {
  const STORAGE_KEY = 'treino_semanal_v1';
  const daysContainer = document.getElementById('days-container');
  const addDayBtn = document.getElementById('add-day-btn');
  const resetBtn = document.getElementById('reset-btn');
  const dayTemplate = document.getElementById('day-template');
  const exerciseTemplate = document.getElementById('exercise-template');

  // Utilities
  const uid = () => Math.random().toString(36).slice(2,9);

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // create sample categories
      const initial = {
        days: [
          { id: uid(), title: 'Peito', exercises: [] },
          { id: uid(), title: 'Costas', exercises: [] },
          { id: uid(), title: 'Pernas', exercises: [] },
        ]
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to parse storage, resetting', e);
      localStorage.removeItem(STORAGE_KEY);
      return load();
    }
  }

  function save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // Render
  function render() {
    const state = load();
    daysContainer.innerHTML = '';
    state.days.forEach(day => {
      const node = dayTemplate.content.cloneNode(true);
      const section = node.querySelector('.day-card');
      section.dataset.id = day.id;

      const titleInput = section.querySelector('.day-title');
      titleInput.value = day.title;

      const addExerciseBtn = section.querySelector('.add-exercise');
      const renameBtn = section.querySelector('.rename-day');
      const deleteDayBtn = section.querySelector('.delete-day');

      const exerciseList = section.querySelector('.exercise-list');
      const addRow = section.querySelector('.add-exercise-row');
      const addConfirm = section.querySelector('.add-exercise-confirm');
      const addCancel = section.querySelector('.add-exercise-cancel');
      const exerciseNameInput = section.querySelector('.exercise-name');
      const setsInput = section.querySelector('.sets');
      const repsInput = section.querySelector('.reps');

      // Populate exercises
      function drawExercises() {
        exerciseList.innerHTML = '';
        day.exercises.forEach(ex => {
          const exNode = exerciseTemplate.content.cloneNode(true);
          const exItem = exNode.querySelector('.exercise-item');
          exItem.dataset.id = ex.id;
          exItem.querySelector('.display.exercise-name').textContent = ex.name;
          exItem.querySelector('.display.exercise-meta').textContent = `${ex.sets} séries • ${ex.reps} rep.`;

          const editBtn = exItem.querySelector('.edit-exercise');
          const deleteBtn = exItem.querySelector('.delete-exercise');
          const editArea = exItem.querySelector('.exercise-edit');
          const displayArea = exItem.querySelector('.exercise-main');

          const editName = exItem.querySelector('.edit-name');
          const editSets = exItem.querySelector('.edit-sets');
          const editReps = exItem.querySelector('.edit-reps');
          const saveEdit = exItem.querySelector('.save-edit');
          const cancelEdit = exItem.querySelector('.cancel-edit');

          editBtn.addEventListener('click', () => {
            displayArea.classList.add('hidden');
            editArea.classList.remove('hidden');
            editName.value = ex.name;
            editSets.value = ex.sets;
            editReps.value = ex.reps;
          });

          cancelEdit.addEventListener('click', () => {
            editArea.classList.add('hidden');
            displayArea.classList.remove('hidden');
          });

          saveEdit.addEventListener('click', () => {
            ex.name = editName.value.trim() || ex.name;
            ex.sets = editSets.value.trim() || ex.sets;
            ex.reps = editReps.value.trim() || ex.reps;
            save(state);
            drawExercises();
          });

          deleteBtn.addEventListener('click', () => {
            if (!confirm('Excluir exercício?')) return;
            day.exercises = day.exercises.filter(e => e.id !== ex.id);
            save(state);
            drawExercises();
          });

          exerciseList.appendChild(exNode);
        });
      }

      drawExercises();

      // Add exercise flow
      addExerciseBtn.addEventListener('click', () => {
        addRow.classList.remove('hidden');
        addExerciseBtn.disabled = true;
        exerciseNameInput.focus();
      });
      addCancel.addEventListener('click', () => {
        addRow.classList.add('hidden');
        addExerciseBtn.disabled = false;
        exerciseNameInput.value = '';
        setsInput.value = '';
        repsInput.value = '';
      });
      addConfirm.addEventListener('click', () => {
        const name = exerciseNameInput.value.trim();
        const sets = setsInput.value.trim() || '—';
        const reps = repsInput.value.trim() || '—';
        if (!name) {
          alert('Informe o nome do exercício.');
          exerciseNameInput.focus();
          return;
        }
        day.exercises.push({ id: uid(), name, sets, reps });
        save(state);
        exerciseNameInput.value = '';
        setsInput.value = '';
        repsInput.value = '';
        addRow.classList.add('hidden');
        addExerciseBtn.disabled = false;
        drawExercises();
      });

      // Rename day title (saved)
      renameBtn.addEventListener('click', () => {
        const newTitle = titleInput.value.trim() || 'Sem nome';
        day.title = newTitle;
        save(state);
        render(); // re-render for consistent ordering
      });

      // Delete day
      deleteDayBtn.addEventListener('click', () => {
        if (!confirm('Excluir esta categoria/dia e todos os exercícios?')) return;
        const newDays = state.days.filter(d => d.id !== day.id);
        state.days = newDays;
        save(state);
        render();
      });

      daysContainer.appendChild(section);
    });
  }

  // Add day
  addDayBtn.addEventListener('click', () => {
    const state = load();
    const name = prompt('Nome da nova categoria/dia (ex: Peito):', 'Nova Categoria');
    if (name === null) return;
    const trimmed = name.trim() || 'Sem nome';
    state.days.push({ id: uid(), title: trimmed, exercises: [] });
    save(state);
    render();
  });

  // Reset (clears storage)
  resetBtn.addEventListener('click', () => {
    if (!confirm('Redefinir todos os dados? Isso irá apagar tudo salvo localmente.')) return;
    localStorage.removeItem(STORAGE_KEY);
    render();
  });

  // Initial render
  render();
})();
