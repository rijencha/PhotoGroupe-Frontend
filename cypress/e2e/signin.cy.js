describe('tSignin', () => {
  it('passes', () => {
    cy.visit('http://localhost:5173/')
    cy.get('#email').type('njndcasj');  })
})
