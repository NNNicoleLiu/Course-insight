describe('Register Page', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3000/register'); // Visit the register page
  });

  it('should display the registration form', () => {
    cy.get('input[type="text"]').should('be.visible');
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]')
      .eq(0)
      .should('be.visible');
    cy.get('input[type="password"]')
      .eq(1)
      .should('be.visible');
    cy.contains('button', 'SIGN UP').should('be.visible');
    cy.get('a').should(($a) => {
      const message = '/login';
      expect($a, message)
        .to.have.attr('href')
        .not.contain('undefined');
    });
  });

  it('should register a new user', () => {
    const email = 'bobbbb' + Date.now() + '@bb.com';
    const pswd = 'Aa123456';
    cy.get('input[type="text"]').type('bbb');
    cy.get('input[type="email"]').type(email);
    cy.get('input[type="password"]')
      .eq(0)
      .type(pswd);
    cy.get('input[type="password"]')
      .eq(1)
      .type(pswd);
    cy.contains('button', 'SIGN UP').click();

    // successful registration redirects to the dashboard page
    cy.url().should('include', '/dashboard');
  });

  it('should show an error when passwords do not match', () => {
    const email = 'bobbbb' + Date.now() + '@bb.com';
    const pswd = 'Aa123456';
    cy.get('input[type="text"]').type('bbb');
    cy.get('input[type="email"]').type(email);
    cy.get('input[type="password"]')
      .eq(0)
      .type(pswd);
    cy.get('input[type="password"]')
      .eq(1)
      .type('AAa123456');
    cy.contains('button', 'SIGN UP').click();

    // Verify error message is shown
    cy.on('window:alert', (str) => {
      expect(str).to.equal(`Passwords do not match.`);
    });
  });

  it('should show an error when email already registerd', () => {
    cy.get('input[type="email"]').type('academic1@academic.com');
    cy.get('input[type="password"]')
      .eq(0)
      .type('Aa123456');
    cy.get('input[type="password"]')
      .eq(1)
      .type('Aa123456');
    cy.contains('button', 'SIGN UP').click();

    // Verify error message is shown
    cy.on('window:alert', (str) => {
      expect(str).to.equal(
        `This email is already registered. Please log in or use the forgot password option.`
      );
    });
  });

  it('should show an error about password not satisfy requirement', () => {
    cy.get('input[type="email"]').type('bbb@academic.com');
    cy.get('input[type="password"]')
      .eq(0)
      .type('Aa12');
    cy.get('input[type="password"]')
      .eq(1)
      .type('Aa12');
    cy.contains('button', 'SIGN UP').click();

    // Verify error message is shown
    cy.on('window:alert', (str) => {
      expect(str).to.equal(
        `Password must be at least 8 characters long and include uppercase, lowercase letters, and a number.`
      );
    });
  });

  // test navigate to login page
  it('should navigate to the login page when clicking the login link', () => {
    cy.get('a')
      .eq(0)
      .click();

    // Verify the URL changes to the login page
    cy.url().should('include', '/login');
  });
});
