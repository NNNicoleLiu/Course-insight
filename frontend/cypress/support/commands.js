
Cypress.Commands.add('login', (email, password) => {
  // Visit the login page
  cy.visit('http://localhost:3000/login');

  // Fill in the login form
  cy.get('input[type="email"]').type(email);
  cy.get('input[type="password"]').type(password);
  
  // Submit the form
  cy.contains('button', 'Login').click();

  // Wait for the dashboard page to load
  cy.url().should('include', '/dashboard');
});
