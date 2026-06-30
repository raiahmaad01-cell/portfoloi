// ===== LOADER =====
window.addEventListener('load', () => {
    setTimeout(() => {
        const loader = document.getElementById('loader');
        if (loader) loader.style.display = 'none';
    }, 2100);
});

// ===== HEADER SCROLL =====
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== HAMBURGER =====
const hamburger = document.getElementById('hamburger');
const nav = document.getElementById('nav');
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    nav.classList.toggle('open');
});
nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        nav.classList.remove('open');
    });
});

// ===== ACTIVE NAV ON SCROLL =====
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(l => l.classList.remove('active'));
            const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
            if (active) active.classList.add('active');
        }
    });
}, { threshold: 0.4 });
sections.forEach(s => observer.observe(s));

// ===== SCROLL REVEAL =====
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, i * 100);
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal, .reveal-right').forEach(el => revealObserver.observe(el));

// ===== SKILL BAR ANIMATION =====
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.querySelectorAll('.skill-item').forEach((item, i) => {
                setTimeout(() => item.classList.add('animated'), i * 150);
            });
            skillObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.2 });
const skillsSection = document.getElementById('skills');
if (skillsSection) skillObserver.observe(skillsSection);

// ===== TODO LIST =====
let tasks = JSON.parse(localStorage.getItem('ahmad_tasks') || '[]');
let filter = 'all';

function save() {
    localStorage.setItem('ahmad_tasks', JSON.stringify(tasks));
}

function render() {
    const list = document.getElementById('todoList');
    const filtered = tasks.filter(t =>
        filter === 'all' ? true : filter === 'done' ? t.done : !t.done
    );
    const doneCount = tasks.filter(t => t.done).length;
    document.getElementById('stats').textContent =
        doneCount + ' of ' + tasks.length + ' tasks completed';

    if (filtered.length === 0) {
        list.innerHTML = '<p style="color:var(--text-muted);text-align:center;font-size:1.5rem;padding:2rem 0">No tasks here!</p>';
        return;
    }
    list.innerHTML = filtered.map(t => `
        <li class="${t.done ? 'done' : ''}" id="item-${t.id}">
            <div class="todo-check ${t.done ? 'checked' : ''}" onclick="toggle(${t.id})">
                ${t.done ? '✓' : ''}
            </div>
            <span class="todo-text" id="text-${t.id}">${escapeHTML(t.text)}</span>
            <button class="edit-btn" onclick="editTask(${t.id})" ${t.done ? 'disabled style="opacity:0.2;cursor:default"' : ''}>✏️</button>
            <button class="del-btn" onclick="remove(${t.id})">🗑</button>
        </li>
    `).join('');
}

function escapeHTML(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function addTask() {
    const input = document.getElementById('taskInput');
    const text = input.value.trim();
    if (!text) {
        input.style.boxShadow = '0 0 0 3px rgba(231,76,60,0.3)';
        setTimeout(() => input.style.boxShadow = '', 1500);
        return;
    }
    tasks.unshift({ id: Date.now(), text, done: false });
    input.value = '';
    save(); render();
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const span = document.getElementById('text-' + id);
    const input = document.createElement('input');
    input.value = task.text;
    input.style.cssText = 'flex:1;background:var(--surface-2);color:var(--text-primary);border:1px solid var(--accent)!important;border-radius:8px;padding:4px 10px;font-size:1.4rem;font-family:inherit;outline:none;';
    span.replaceWith(input);
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    input.addEventListener('blur', () => saveEdit(id, input.value));
    input.addEventListener('keydown', e => {
        if (e.key === 'Enter') saveEdit(id, input.value);
        if (e.key === 'Escape') render();
    });
}

function saveEdit(id, newText) {
    newText = newText.trim();
    if (!newText) { render(); return; }
    tasks = tasks.map(t => t.id === id ? { ...t, text: newText } : t);
    save(); render();
}

function toggle(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    save(); render();
}

function remove(id) {
    tasks = tasks.filter(t => t.id !== id);
    save(); render();
}

function setFilter(f, btn) {
    filter = f;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
}

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('taskInput');
    if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });
    render();
});
