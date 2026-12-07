describe('critical flows', () => {
  it('lets an agent create a case', () => {
    cy.visit('/cases');
    cy.get('select').first().select('agent');
    cy.contains('a', 'New case').click();

    cy.get('input[name="title"]').type('Created with Cypress');
    cy.get('input[name="description"]').type('Created by the Cypress critical flow');
    cy.get('select[name="customerId"]').select(1);
    cy.contains('button', 'Create case').click();

    cy.location('pathname').should('match', /^\/cases\/c-\d+$/);
    cy.contains('h1', /^Case CF-/).should('be.visible');
  });

  it('lets an agent change the status of a case', () => {
    cy.visit('/cases?status=new');
    cy.get('select').first().select('agent');
    cy.contains('a', /^CF-/).click();

    cy.contains('button', 'Mark in progress').click();

    cy.contains('button', 'Mark resolved').should('be.visible');
    cy.contains('button', 'Mark in progress').should('not.exist');
  });

  it('rolls back and shows an error when saving fails with HTTP 500', () => {
    cy.visit('/cases?status=new');
    cy.contains('a', /^CF-/)
      .invoke('attr', 'href')
      .then((href) => {
        cy.visit(`${href}?mock_fail=500`);
        cy.get('select').first().select('agent');
        cy.contains('button', 'Mark in progress').click();

        cy.get('[role="alert"]').contains('Could not update the case').should('be.visible');
        cy.contains('button', 'Mark in progress').should('be.visible');
      });
  });
});
