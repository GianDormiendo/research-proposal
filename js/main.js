
// Main JavaScript for Research Proposals Website

document.addEventListener('DOMContentLoaded', function() {
    // Initialize variables
    const proposals = JSON.parse(document.getElementById('proposals-data').textContent);
    const proposalsGrid = document.getElementById('proposalsGrid');
    const searchInput = document.getElementById('searchInput');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const totalCount = document.getElementById('totalCount');
    const totalWords = document.getElementById('totalWords');
    
    // Calculate totals
    function updateTotals() {
        const visibleProposals = proposals.filter(p => p.visible !== false);
        totalCount.textContent = visibleProposals.length;
        
        const totalWordsCount = visibleProposals.reduce((sum, p) => sum + (p.word_count || 0), 0);
        totalWords.textContent = (totalWordsCount / 1000).toFixed(1) + 'k';
    }
    
    // Render proposals
    function renderProposals(filteredProposals = proposals) {
        proposalsGrid.innerHTML = '';
        
        if (filteredProposals.length === 0) {
            proposalsGrid.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 20px;"></i>
                    <h3>No proposals found</h3>
                    <p>Try different search terms or filters</p>
                </div>
            `;
            return;
        }
        
        filteredProposals.forEach(proposal => {
            const card = document.createElement('div');
            card.className = 'proposal-card';
            card.innerHTML = `
                <div class="proposal-header">
                    <h3>${proposal.title}</h3>
                    ${proposal.date ? `<p class="proposal-date"><i class="fas fa-calendar"></i> ${proposal.date}</p>` : ''}
                    ${proposal.abstract ? `<p class="proposal-abstract">${proposal.abstract}</p>` : `<p class="proposal-abstract">${proposal.preview}</p>`}
                    <div class="proposal-meta">
                        <span><i class="fas fa-file-word"></i> ${proposal.word_count || 0} words</span>
                        <span><i class="fas fa-layer-group"></i> ${proposal.sections || 1} sections</span>
                    </div>
                </div>
                <div class="proposal-actions">
                    <a href="proposals/${proposal.clean_name}.html" class="btn">
                        <i class="fas fa-eye"></i> View Proposal
                    </a>
                    <a href="uploads/${proposal.filename}" class="btn btn-outline" download>
                        <i class="fas fa-download"></i> DOCX
                    </a>
                </div>
            `;
            proposalsGrid.appendChild(card);
        });
    }
    
    // Search functionality
    function performSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        proposals.forEach(proposal => {
            const searchText = (proposal.title + ' ' + proposal.abstract + ' ' + proposal.preview).toLowerCase();
            proposal.visible = searchText.includes(searchTerm);
        });
        
        const visibleProposals = proposals.filter(p => p.visible !== false);
        renderProposals(visibleProposals);
        updateTotals();
    }
    
    // Filter functionality
    function setupFilters() {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // Toggle active class
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                const filterType = this.dataset.filter;
                let filtered = [...proposals];
                
                switch(filterType) {
                    case 'recent':
                        filtered.sort((a, b) => b.date.localeCompare(a.date));
                        break;
                    case 'oldest':
                        filtered.sort((a, b) => a.date.localeCompare(b.date));
                        break;
                    case 'longest':
                        filtered.sort((a, b) => (b.word_count || 0) - (a.word_count || 0));
                        break;
                    case 'shortest':
                        filtered.sort((a, b) => (a.word_count || 0) - (b.word_count || 0));
                        break;
                }
                
                renderProposals(filtered);
                updateTotals();
            });
        });
    }
    
    // Initialize
    function init() {
        // Initial render
        renderProposals(proposals);
        updateTotals();
        
        // Setup event listeners
        searchInput.addEventListener('input', performSearch);
        setupFilters();
        
        // Add keyboard shortcut for search
        document.addEventListener('keydown', function(e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                searchInput.focus();
            }
        });
        
        // Add tooltips
        const tooltips = document.querySelectorAll('[title]');
        tooltips.forEach(tooltip => {
            tooltip.addEventListener('mouseenter', showTooltip);
            tooltip.addEventListener('mouseleave', hideTooltip);
        });
    }
    
    // Tooltip functions
    function showTooltip(e) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = this.title;
        document.body.appendChild(tooltip);
        
        const rect = this.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) + 'px';
        tooltip.style.top = rect.top - 10 + 'px';
    }
    
    function hideTooltip() {
        const tooltip = document.querySelector('.tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }
    
    // Start the application
    init();
});
    