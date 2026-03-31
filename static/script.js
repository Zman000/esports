// 1. Tab Switching Logic
const navButtons = document.querySelectorAll('.nav-btn');
const pages = document.querySelectorAll('.page-content');

navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        navButtons.forEach(b => b.classList.remove('active'));
        pages.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetId = btn.getAttribute('data-target');
        document.getElementById(targetId).classList.add('active');
    });
});

// 2. Load Stats Table Data
const players = [
    { name: "karam1l", team: "AST", rnd: 300, rating: 1.38, acs: 263.6, kd: 1.53, adr: 173.1, kpr: 0.98, hs: "33%", kmax: 32 },
    { name: "marteen", team: "M8", rnd: 470, rating: 1.37, acs: 270.9, kd: 1.43, adr: 173.0, kpr: 0.97, hs: "31%", kmax: 39 },
    { name: "Samyyy", team: "Bnt", rnd: 277, rating: 1.36, acs: 292.3, kd: 1.49, adr: 188.2, kpr: 1.03, hs: "28%", kmax: 35 },
    { name: "Zanks", team: "Dyna", rnd: 287, rating: 1.34, acs: 272.1, kd: 1.37, adr: 174.1, kpr: 0.99, hs: "29%", kmax: 41 }
];

const statsBody = document.getElementById('stats-body');
players.forEach(p => {
    statsBody.innerHTML += `
        <tr>
            <td style="text-align:left"><strong>${p.name}</strong><br><small style="color:gray">${p.team}</small></td>
            <td>👤👤</td>
            <td>${p.rnd}</td>
            <td class="hp-purple">${p.rating}</td>
            <td class="hp-blue">${p.acs}</td>
            <td class="hp-purple">${p.kd}</td>
            <td class="hp-yellow">${p.adr}</td>
            <td class="hp-green">${p.kpr}</td>
            <td class="hp-green">${p.hs}</td>
            <td style="font-weight:bold; color:#1e40af;">${p.kmax}</td>
        </tr>
    `;
});

// 3. Load Past Matches Data
const pastMatches = [
    { t1: "Sharper Esports", s1: 1, t2: "Motiv Esports", s2: 0, date: "Yesterday" },
    { t1: "Enterprise Esports", s1: 2, t2: "Mandatory", s2: 1, date: "Mar 15" },
    { t1: "Nongshim RedForce", s1: 3, t2: "Paper Rex", s2: 0, date: "Mar 10" }
];

const matchContainer = document.getElementById('past-matches-list');
pastMatches.forEach(m => {
    matchContainer.innerHTML += `
        <div class="match-card">
            <div>
                <div><strong>${m.t1}</strong> <span style="color:var(--text-muted)">${m.s1}</span></div>
                <div style="margin-top:4px;"><strong>${m.t2}</strong> <span style="color:var(--text-muted)">${m.s2}</span></div>
            </div>
            <div style="color:gray; text-align:right;">
                <span style="font-size: 12px; text-transform: uppercase;">Final</span><br>
                ${m.date}
            </div>
        </div>
    `;
});

// --- Search Bar Functionality (Dedicated Page) ---
const searchInput = document.querySelector('.search-area input');
const searchResultsList = document.getElementById('search-results-list');
const searchQueryDisplay = document.getElementById('search-query-display');

searchInput.addEventListener('keypress', async (e) => {
    // Only trigger when the user presses the 'Enter' key
    if (e.key === 'Enter') {
        const query = e.target.value.trim();
        
        // Don't search if the query is empty or too short
        if (query.length < 2) return;

        // 1. Switch the UI to the Search Results page
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active')); // Unhighlight nav buttons
        document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active')); // Hide all pages
        document.getElementById('search-results').classList.add('active'); // Show search results
        
        // 2. Set loading state
        searchQueryDisplay.textContent = `"${query}"`;
        searchResultsList.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">Searching database...</p>';

        try {
            // 3. Fetch data from your Flask backend
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
            if (!response.ok) throw new Error("Network response was not ok");
            
            const results = await response.json();
            
            // 4. Clear the loading text
            searchResultsList.innerHTML = ''; 
            
            // 5. Handle empty results
            if (results.length === 0) {
                searchResultsList.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">No matches found for this search.</p>';
                return;
            }

            // 6. Render the results using your existing CSS classes
            results.forEach(m => {
                // Format the date (optional, depends on how MySQL returns it)
                const dateObj = new Date(m.date);
                const dateStr = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

                searchResultsList.innerHTML += `
                    <div class="match-card">
                        <div>
                            <div style="font-size: 11px; color: var(--accent-red); margin-bottom: 4px; text-transform: uppercase; font-weight: bold;">
                                ${m.tournament_name}
                            </div>
                            <div><strong>${m.team1_name}</strong> vs <strong>${m.team2_name}</strong></div>
                        </div>
                        <div style="color: var(--text-muted); text-align: right; font-size: 12px;">
                            ${dateStr}
                        </div>
                    </div>
                `;
            });
            
        } catch (error) {
            console.error("Error fetching search results:", error);
            searchResultsList.innerHTML = '<p style="color: var(--accent-red); text-align: center; padding: 20px;">Error loading results. Ensure your Flask server is running.</p>';
        }
    }
});