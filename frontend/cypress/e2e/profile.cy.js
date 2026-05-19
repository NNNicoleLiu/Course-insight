describe('Profile Page', () => {
  it('shows the profile for academic user', () => {
    // login as academic user
    cy.login('academic1@academic.com', 'Aa123456');
    cy.wait(1500);
    cy.visit('http://localhost:3000/profile');

    // profile image
    cy.contains('div', 'Upload Image');
    cy.contains('div', 'Upload Image').click();
    cy.get('input[type="file"]');

    // profile info
    cy.contains('h3', 'Profile');
    cy.get('table').contains('tr', 'Username');
    cy.get('table').contains('td', 'academic 1');
    cy.get('table').contains('tr', 'Email');
    cy.get('table').contains('td', 'academic1@academic.com');
    cy.get('table').contains('tr', 'Password');
    // reset password
    cy.get('table')
      .get('td')
      .contains('div', 'Reset Password')
      .click();
    cy.url().should('include', '/reset-password');
    cy.visit('http://localhost:3000/profile');
    cy.get('table').contains('tr', 'Status');
    cy.get('table').contains('td', 'academic');

    // edit profile
    cy.contains('button', 'Edit Profile').click();
    cy.get('div').contains('h6', 'Username');
    cy.get('input[type="text"]')
      .eq(0)
      .should('have.value', 'academic 1');
    cy.contains('button', 'Cancel').click();
    cy.contains('button', 'Edit Profile').click();
    cy.get('input[type="text"]')
      .eq(0)
      .clear()
      .type('academic New');
    cy.contains('button', 'Save').click();

    // check update name
    cy.get('table').contains('tr', 'Username');
    cy.get('table').contains('td', 'academic New');
    cy.wait(1000);
    // update back
    cy.contains('button', 'Edit Profile').click();
    cy.get('input[type="text"]')
      .eq(0)
      .clear()
      .type('academic 1');
    cy.contains('button', 'Save').click();
    cy.wait(1000);
    // check skills
    cy.contains('h3', 'Skills');
    cy.contains('div', 'Edit Skills').click();
    cy.get('[aria-label="Click to add your skills"]').click();
    cy.get('input[type="text"]').type('testtesttest');
    cy.get('[aria-label="Add"]').click();
    cy.contains('div', 'testtesttest');
    cy.contains('button', 'Cancel').click();
  });

  it('shows the profile for student user', () => {
    // login as student user
    cy.login('studenttest@student.com', 'Aa123456');
    cy.wait(1500);
    cy.visit('http://localhost:3000/profile');

    cy.get('table').contains('tr', 'Status');
    cy.get('table').contains('td', 'student');
    cy.get('table')
      .get('td')
      .contains('div', 'Academic Promotion')
      .click();
    cy.contains('button', 'Cancel').click();
  });

  it('shows the profile for admin user', () => {
    // login as student user
    cy.login('admin@admin.com', 'Aa123456');
    cy.wait(1500);
    cy.visit('http://localhost:3000/profile');

    cy.get('table').contains('tr', 'Status');
    cy.get('table').contains('td', 'admin');
  });
});
