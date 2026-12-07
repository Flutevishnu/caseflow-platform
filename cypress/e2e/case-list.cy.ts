describe('case list', () => {
    it('shows the cases', () => {
      cy.visit('/cases');
  
      cy.contains('h1', 'Cases').should('be.visible');
      cy.get('[role="table"]').should('be.visible');
      cy.get('[role="row"]').should('have.length.greaterThan', 1);
    });
  });