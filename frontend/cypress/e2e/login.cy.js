describe('Login Page', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3000/login'); // Visit the login page
  });

  it('should display the login form', () => {
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
    cy.contains('button', 'Login').should('be.visible');
    cy.get('a').should(($a) => {
      const message = '/register';
      expect($a, message)
        .to.have.attr('href')
        .not.contain('undefined');
    });
    cy.get('a').should(($a) => {
      const message = '/reset-password';
      expect($a, message)
        .to.have.attr('href')
        .not.contain('undefined');
    });
  });

  it('should log in with valid credentials', () => {
    cy.get('input[type="email"]').type('academic1@academic.com');
    cy.get('input[type="password"]').type('Aa123456');
    cy.contains('button', 'Login').click();

    // successful login redirects to the dashboard
    cy.url().should('include', '/dashboard');
  });

  // test wrong password
  it('should show an error with invalid credentials', () => {
    cy.get('input[type="email"]').type('academic1@academic.com');
    cy.get('input[type="password"]').type('wrongpassword');
    cy.contains('button', 'Login').click();

    // Verify error message is shown
    cy.on('window:alert', (str) => {
      expect(str).to.equal(`Invalid mail or password`);
    });
  });
  // test wrong email
  it('should show an error with invalid credentials', () => {
    cy.get('input[type="email"]').type('wrongemail@example.com');
    cy.get('input[type="password"]').type('wrongpassword');
    cy.contains('button', 'Login').click();

    // Verify error message is shown
    cy.on('window:alert', (str) => {
      expect(str).to.equal(`No such a User! Invalid mail or password`);
    });
  });
  // test navigate to register
  it('should navigate to the register page when clicking the register link', () => {
    cy.get('a')
      .eq(0)
      .click();

    // Verify the URL changes to the register page
    cy.url().should('include', '/register');
  });
  // test navigate to reset password
  it('should navigate to the reset password when clicking the forget password link', () => {
    cy.get('a')
      .eq(1)
      .click();

    // Verify the URL changes to the reset password page
    cy.url().should('include', '/reset-password');
  });
});
