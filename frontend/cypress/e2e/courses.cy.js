describe('Course Page', () => {
  it('shows courses page for student user', () => {
    // login as student user
    cy.login('studenttest@student.com', 'Aa123456');
    cy.wait(1000);
    cy.get('header')
      .contains('button', 'Course')
      .click();
    cy.get('div').contains('h3', 'My Courses');
    cy.get('div').contains('h3', 'All Courses');
    cy.wait(1000);
    cy.contains('p', 'COMP9020 - Foundations of Computer Science').click();
    cy.contains('h1', 'COMP9020 - Foundations of Computer Science');
    cy.wait(1000);
    cy.contains('button', 'Add to My List').click();

    cy.contains('button', 'Back').click();
    cy.contains('span', 'COMP9020 - Foundations of Computer Science');
    cy.wait(1000);
    cy.get('[aria-label="close"]')
      .eq(0)
      .click();
    cy.wait(1000);
    cy.contains('span', 'Yes').click();
    cy.get('[alt="Unsaved"]')
      .eq(0)
      .click();
    cy.wait(1000);
    cy.get('[alt="Unsaved"]')
      .eq(0)
      .click();
    cy.wait(1000);
    cy.contains('button', 'Select All').click();
    cy.wait(1000);
    cy.contains('button', 'Skills Summary').click();
    cy.contains('div', 'Skills Summary');
    cy.get('g');
    cy.wait(1000);
    cy.contains('button', 'Close').click();
    cy.wait(1000);
    cy.contains('button', 'Match project').click();
    cy.url().should('include', '/projects');
  });

  it('shows course page for academic/admin user', () => {
    // login as academic user
    cy.login('academic1@academic.com', 'Aa123456');
    cy.wait(1000);
    cy.get('header')
      .contains('button', 'Course')
      .click();
    cy.get('div').contains('h3', 'My Courses');
    cy.get('div').contains('h3', 'All Courses');
  });
});
