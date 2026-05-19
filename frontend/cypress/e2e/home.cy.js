describe('home Page', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3000/'); // Visit the home page
  });

  // test navigate to login page
  it('should navigate to the login when clicking login button', () => {
    cy.get('a')
      .eq(2)
      .click();

    // Verify the URL changes to the login page
    cy.url().should('include', '/login');
  });
  // test navigate to register page
  it('should navigate to the login when clicking register button', () => {
    cy.get('a')
      .eq(1)
      .click();

    // Verify the URL changes to the register page
    cy.url().should('include', '/register');
  });
});
