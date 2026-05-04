// ========== Background Particle Animation ==========
(function initBgCanvas() {
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.hue = Math.random() > 0.5 ? 240 : 270;
        }
        update() {
            this.x += this.speedX; this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.opacity})`;
            ctx.fill();
        }
    }
    for (let i = 0; i < 80; i++) particles.push(new Particle());

    function connectParticles() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.08 * (1 - dist / 150)})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        connectParticles();
        requestAnimationFrame(animate);
    }
    animate();
})();

// ========== Navigation ==========
const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');

navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const page = item.dataset.page;
        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        pages.forEach(p => p.classList.remove('active'));
        document.getElementById(`page-${page}`).classList.add('active');
        // Close sidebar on mobile
        document.getElementById('sidebar').classList.remove('open');
    });
});

// Mobile menu toggle
document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
});

// ========== Greeting ==========
(function updateGreeting() {
    const h = new Date().getHours();
    let g = '早上好';
    if (h >= 12 && h < 18) g = '下午好';
    else if (h >= 18) g = '晚上好';
    document.getElementById('greetingText').textContent = `${g}，Churya 👋`;
})();

// ========== Animated Counters ==========
function animateCounters() {
    document.querySelectorAll('.stat-value').forEach(el => {
        const target = parseInt(el.dataset.target);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const increment = target / 60;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) { current = target; clearInterval(timer); }
            el.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
        }, 20);
    });
}

// ========== Chart Drawing Utilities ==========
function getCtx(id) {
    const c = document.getElementById(id);
    if (!c) return null;
    const ctx = c.getContext('2d');
    c.width = c.parentElement.clientWidth - 48;
    return { ctx, w: c.width, h: c.height };
}

function drawMainChart() {
    const res = getCtx('mainChart');
    if (!res) return;
    const { ctx, w, h } = res;
    const data = [30, 45, 35, 60, 55, 70, 50, 80, 65, 90, 75, 95];
    const data2 = [20, 30, 25, 40, 35, 50, 40, 55, 45, 60, 50, 65];
    const labels = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
    const maxVal = 100;
    const padL = 40, padR = 20, padT = 20, padB = 40;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;

    ctx.clearRect(0, 0, w, h);

    // Grid lines
    for (let i = 0; i <= 4; i++) {
        const y = padT + (chartH / 4) * i;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y);
        ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#64748b'; ctx.font = '11px Inter'; ctx.textAlign = 'right';
        ctx.fillText(maxVal - (maxVal / 4) * i, padL - 8, y + 4);
    }

    // Labels
    ctx.textAlign = 'center';
    data.forEach((_, i) => {
        const x = padL + (chartW / (data.length - 1)) * i;
        ctx.fillStyle = '#64748b'; ctx.font = '11px Inter';
        ctx.fillText(labels[i], x, h - 10);
    });

    // Draw area + line
    function drawLine(dataset, color, gradColor) {
        const points = dataset.map((v, i) => ({
            x: padL + (chartW / (dataset.length - 1)) * i,
            y: padT + chartH - (v / maxVal) * chartH
        }));
        // Area gradient
        const grad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
        grad.addColorStop(0, gradColor);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.moveTo(points[0].x, padT + chartH);
        points.forEach((p, i) => {
            if (i === 0) { ctx.lineTo(p.x, p.y); return; }
            const prev = points[i - 1];
            const cpx1 = prev.x + (p.x - prev.x) / 3;
            const cpx2 = prev.x + 2 * (p.x - prev.x) / 3;
            ctx.bezierCurveTo(cpx1, prev.y, cpx2, p.y, p.x, p.y);
        });
        ctx.lineTo(points[points.length - 1].x, padT + chartH);
        ctx.closePath(); ctx.fillStyle = grad; ctx.fill();

        // Line
        ctx.beginPath();
        points.forEach((p, i) => {
            if (i === 0) { ctx.moveTo(p.x, p.y); return; }
            const prev = points[i - 1];
            const cpx1 = prev.x + (p.x - prev.x) / 3;
            const cpx2 = prev.x + 2 * (p.x - prev.x) / 3;
            ctx.bezierCurveTo(cpx1, prev.y, cpx2, p.y, p.x, p.y);
        });
        ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

        // Dots
        points.forEach(p => {
            ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = color; ctx.fill();
            ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = '#0f0f23'; ctx.fill();
        });
    }

    drawLine(data2, '#a855f7', 'rgba(168,85,247,0.15)');
    drawLine(data, '#6366f1', 'rgba(99,102,241,0.2)');
}

function drawDoughnut() {
    const res = getCtx('doughnutChart');
    if (!res) return;
    const { ctx, w, h } = res;
    const data = [
        { label: '产品开发', value: 35, color: '#6366f1' },
        { label: '市场营销', value: 25, color: '#a855f7' },
        { label: '客户支持', value: 20, color: '#10b981' },
        { label: '数据分析', value: 12, color: '#f59e0b' },
        { label: '其他', value: 8, color: '#ef4444' },
    ];
    const total = data.reduce((s, d) => s + d.value, 0);
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 20, inner = r * 0.62;
    let angle = -Math.PI / 2;

    ctx.clearRect(0, 0, w, h);
    data.forEach(d => {
        const sliceAngle = (d.value / total) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(cx, cy, r, angle, angle + sliceAngle);
        ctx.arc(cx, cy, inner, angle + sliceAngle, angle, true); ctx.closePath();
        ctx.fillStyle = d.color; ctx.fill();
        angle += sliceAngle;
    });
    // Center text
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 22px Inter'; ctx.textAlign = 'center';
    ctx.fillText(total + '%', cx, cy + 2);
    ctx.fillStyle = '#94a3b8'; ctx.font = '11px Inter';
    ctx.fillText('总占比', cx, cy + 20);

    // Legend
    const legend = document.getElementById('doughnutLegend');
    legend.innerHTML = data.map(d => `
        <div class="legend-item">
            <div class="legend-left"><span class="legend-dot" style="background:${d.color}"></span><span>${d.label}</span></div>
            <span class="legend-value">${d.value}%</span>
        </div>
    `).join('');
}

function drawBarChart() {
    const res = getCtx('barChart');
    if (!res) return;
    const { ctx, w, h } = res;
    const data = [65, 80, 45, 90, 55, 70, 85, 60, 75, 50, 88, 72];
    const labels = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
    const maxVal = 100;
    const padL = 40, padR = 20, padT = 20, padB = 40;
    const chartW = w - padL - padR, chartH = h - padT - padB;
    const barW = (chartW / data.length) * 0.5;
    const gap = (chartW / data.length) * 0.5;

    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i <= 4; i++) {
        const y = padT + (chartH / 4) * i;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y);
        ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#64748b'; ctx.font = '11px Inter'; ctx.textAlign = 'right';
        ctx.fillText(maxVal - (maxVal / 4) * i, padL - 8, y + 4);
    }

    data.forEach((v, i) => {
        const x = padL + i * (barW + gap) + gap / 2;
        const barH = (v / maxVal) * chartH;
        const y = padT + chartH - barH;
        const grad = ctx.createLinearGradient(x, y, x, padT + chartH);
        grad.addColorStop(0, '#6366f1');
        grad.addColorStop(1, '#a855f7');
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]);
        ctx.fillStyle = grad; ctx.fill();
        ctx.fillStyle = '#64748b'; ctx.font = '10px Inter'; ctx.textAlign = 'center';
        ctx.fillText(labels[i], x + barW / 2, h - 10);
    });
}

function drawAreaChart() {
    const res = getCtx('areaChart');
    if (!res) return;
    const { ctx, w, h } = res;
    const data = [100, 250, 400, 650, 900, 1200, 1800, 2400, 3200, 4500, 6200, 8500];
    const maxVal = 9000;
    const padL = 50, padR = 20, padT = 20, padB = 30;
    const chartW = w - padL - padR, chartH = h - padT - padB;

    ctx.clearRect(0, 0, w, h);
    const points = data.map((v, i) => ({
        x: padL + (chartW / (data.length - 1)) * i,
        y: padT + chartH - (v / maxVal) * chartH
    }));

    const grad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
    grad.addColorStop(0, 'rgba(16,185,129,0.3)');
    grad.addColorStop(1, 'rgba(16,185,129,0)');
    ctx.beginPath(); ctx.moveTo(points[0].x, padT + chartH);
    points.forEach((p, i) => {
        if (i === 0) { ctx.lineTo(p.x, p.y); return; }
        const prev = points[i - 1];
        ctx.bezierCurveTo(prev.x + (p.x - prev.x) / 3, prev.y, prev.x + 2 * (p.x - prev.x) / 3, p.y, p.x, p.y);
    });
    ctx.lineTo(points[points.length - 1].x, padT + chartH);
    ctx.closePath(); ctx.fillStyle = grad; ctx.fill();

    ctx.beginPath();
    points.forEach((p, i) => {
        if (i === 0) { ctx.moveTo(p.x, p.y); return; }
        const prev = points[i - 1];
        ctx.bezierCurveTo(prev.x + (p.x - prev.x) / 3, prev.y, prev.x + 2 * (p.x - prev.x) / 3, p.y, p.x, p.y);
    });
    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.5; ctx.stroke();
}

function drawFunnel() {
    const container = document.getElementById('funnelChart');
    if (!container) return;
    const data = [
        { label: '访问', value: 10000, pct: '100%' },
        { label: '注册', value: 6500, pct: '65%' },
        { label: '激活', value: 4200, pct: '42%' },
        { label: '付费', value: 1800, pct: '18%' },
        { label: '续费', value: 920, pct: '9.2%' },
    ];
    const colors = ['#6366f1', '#818cf8', '#a855f7', '#c084fc', '#e879f9'];
    container.innerHTML = data.map((d, i) => {
        const widthPct = 100 - i * 15;
        return `<div class="funnel-bar" style="width:${widthPct}%;background:${colors[i]};margin:0 auto;" data-value="${d.pct}">${d.label} (${d.value.toLocaleString()})</div>`;
    }).join('');
}

// ========== Activity Data ==========
function renderActivities() {
    const activities = [
        { text: '新用户 <strong>张三</strong> 完成了注册', time: '5分钟前', color: '#10b981' },
        { text: '数据分析报告已自动生成', time: '15分钟前', color: '#6366f1' },
        { text: '系统检测到异常流量，已自动处理', time: '1小时前', color: '#f59e0b' },
        { text: '月度营收目标达成 <strong>92%</strong>', time: '2小时前', color: '#a855f7' },
        { text: 'API 服务更新到 v2.4.1', time: '3小时前', color: '#6366f1' },
    ];
    const list = document.getElementById('activityList');
    list.innerHTML = activities.map(a => `
        <div class="activity-item">
            <span class="activity-dot" style="background:${a.color}"></span>
            <div class="activity-content">
                <div class="activity-text">${a.text}</div>
                <div class="activity-time">${a.time}</div>
            </div>
        </div>
    `).join('');
}

// ========== Todo List ==========
const todos = [
    { text: '完成Q2数据分析报告', priority: 'high', done: false },
    { text: '优化首页加载性能', priority: 'medium', done: false },
    { text: '审核新功能设计稿', priority: 'high', done: false },
    { text: '更新API文档', priority: 'low', done: true },
    { text: '部署v2.5版本', priority: 'medium', done: false },
];

function renderTodos() {
    const list = document.getElementById('todoList');
    list.innerHTML = todos.map((t, i) => `
        <div class="todo-item">
            <button class="todo-check ${t.done ? 'checked' : ''}" onclick="toggleTodo(${i})">${t.done ? '✓' : ''}</button>
            <span class="todo-text ${t.done ? 'done' : ''}">${t.text}</span>
            <span class="todo-priority priority-${t.priority}">${t.priority === 'high' ? '高' : t.priority === 'medium' ? '中' : '低'}</span>
        </div>
    `).join('');
}

function toggleTodo(i) {
    todos[i].done = !todos[i].done;
    renderTodos();
    showToast(todos[i].done ? '✅ 任务已完成' : '↩️ 任务已恢复');
}

document.getElementById('addTodoBtn').addEventListener('click', () => {
    const text = prompt('输入新任务:');
    if (text) {
        todos.unshift({ text, priority: 'medium', done: false });
        renderTodos();
        showToast('📝 任务已添加');
    }
});

// ========== Kanban ==========
function renderKanban() {
    const tasks = {
        todo: [
            { title: '重构用户认证模块', desc: '使用JWT替换现有session机制', tag: 'dev', date: '5月10日' },
            { title: '设计数据大屏', desc: '为管理后台创建实时数据监控大屏', tag: 'design', date: '5月12日' },
            { title: '修复分页bug', desc: '列表页在第三页时数据显示异常', tag: 'bug', date: '5月8日' },
        ],
        progress: [
            { title: '接入AI推荐引擎', desc: '集成机器学习模型实现个性化推荐', tag: 'feature', date: '5月6日' },
            { title: '性能优化', desc: '减少首屏加载时间至2秒以内', tag: 'dev', date: '5月9日' },
        ],
        done: [
            { title: '用户反馈系统', desc: '实现应用内反馈收集和管理功能', tag: 'feature', date: '5月3日' },
            { title: 'UI组件库升级', desc: '升级至最新设计规范V3.0', tag: 'design', date: '5月2日' },
            { title: '数据库索引优化', desc: '查询性能提升300%', tag: 'dev', date: '5月1日' },
            { title: '安全审计修复', desc: '修复XSS和CSRF安全漏洞', tag: 'bug', date: '4月28日' },
        ]
    };
    const tagNames = { dev: '开发', design: '设计', bug: 'Bug', feature: '功能' };
    Object.entries(tasks).forEach(([status, list]) => {
        const container = document.getElementById(status === 'todo' ? 'todoCards' : status === 'progress' ? 'progressCards' : 'doneCards');
        container.innerHTML = list.map(t => `
            <div class="kanban-card" draggable="true">
                <div class="kanban-card-title">${t.title}</div>
                <div class="kanban-card-desc">${t.desc}</div>
                <div class="kanban-card-footer">
                    <span class="kanban-tag tag-${t.tag}">${tagNames[t.tag]}</span>
                    <span class="kanban-card-date">${t.date}</span>
                </div>
            </div>
        `).join('');
    });
}

// ========== AI Chat ==========
const aiResponses = {
    '分析本周数据趋势': '📊 本周数据分析：\n\n1. 活跃用户同比增长 12.5%，主要来自移动端\n2. 平均会话时长提升至 8.3 分钟\n3. 转化率为 4.2%，高于行业平均 3.1%\n4. 建议加大在社交渠道的投入，ROI表现最佳\n\n总体趋势向好，建议保持当前运营策略。',
    '生成月度报告': '📋 5月月度报告摘要：\n\n• 总收入：¥89,420（环比+8.2%）\n• 新增用户：2,847\n• 任务完成率：87.3%\n• 系统可用性：99.97%\n• 客户满意度：4.6/5.0\n\n报告已生成，可前往数据分析页面查看详情。',
    '优化任务优先级': '🎯 任务优先级优化建议：\n\n紧急且重要：\n1. 修复分页bug（影响用户体验）\n2. 性能优化（首屏加载）\n\n重要但不紧急：\n3. 接入AI推荐引擎\n4. 重构认证模块\n\n建议先聚焦用户体验相关任务。',
};

function addChatMessage(text, isUser = false) {
    const chatWindow = document.getElementById('chatWindow');
    const time = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-message ${isUser ? 'user' : 'ai'}`;
    msgDiv.innerHTML = `
        <div class="chat-avatar">${isUser ? 'U' : 'AI'}</div>
        <div class="chat-bubble">
            <p>${text.replace(/\n/g, '<br>')}</p>
            <span class="chat-time">${time}</span>
        </div>
    `;
    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function handleChat(msg) {
    addChatMessage(msg, true);
    setTimeout(() => {
        const response = aiResponses[msg] || `收到您的问题："${msg}"。\n\n我正在分析相关数据，基于当前系统数据，一切指标运行正常。如需更详细的分析，请提供具体的分析维度。`;
        addChatMessage(response);
    }, 800 + Math.random() * 500);
}

document.getElementById('sendBtn').addEventListener('click', () => {
    const input = document.getElementById('chatInput');
    if (input.value.trim()) { handleChat(input.value.trim()); input.value = ''; }
});
document.getElementById('chatInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('sendBtn').click();
});
document.querySelectorAll('.prompt-chip').forEach(chip => {
    chip.addEventListener('click', () => handleChat(chip.dataset.prompt));
});

// ========== Toast ==========
function showToast(msg) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast'; toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ========== Chart Tabs ==========
document.querySelectorAll('.chart-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
        tab.parentElement.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        drawMainChart();
        showToast(`📈 已切换到${tab.textContent}视图`);
    });
});

// ========== Notifications ==========
document.getElementById('notifBtn').addEventListener('click', () => {
    showToast('🔔 3条新通知');
    document.querySelector('.notification-dot').style.display = 'none';
});

// ========== Init ==========
window.addEventListener('DOMContentLoaded', () => {
    animateCounters();
    drawMainChart();
    drawDoughnut();
    renderActivities();
    renderTodos();
    renderKanban();
    // Delayed chart rendering for analytics page
    setTimeout(() => { drawBarChart(); drawAreaChart(); drawFunnel(); }, 100);
});

window.addEventListener('resize', () => {
    drawMainChart(); drawDoughnut(); drawBarChart(); drawAreaChart();
});

// Tab click re-draw
navItems.forEach(item => {
    item.addEventListener('click', () => {
        setTimeout(() => {
            drawMainChart(); drawDoughnut(); drawBarChart(); drawAreaChart(); drawFunnel();
        }, 50);
    });
});
