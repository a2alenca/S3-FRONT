describe("Seguimiento de entrenamientos", () => {
  it("debería navegar desde Inicio y mostrar el listado REST", () => {
    cy.visit("/");

    cy.contains("h1", "Seguimiento de Entrenamientos").should("be.visible");

    // Verifica que el service worker de MSW quedó registrado en el navegador.
    cy.window().then((ventana) => {
      return ventana.navigator.serviceWorker
        .getRegistrations()
        .then((registros) => {
          expect(registros.length).to.be.greaterThan(0);
        });
    });

    cy.contains("a", "Ver entrenamientos").click();

    cy.location("pathname").should("eq", "/entrenamientos");
    cy.contains("h1", "Planes de Entrenamiento").should("be.visible");
    cy.contains("Cargando entrenamientos...").should("not.exist");

    cy.contains("h2", "Rutina Full Body Fuerza").should("be.visible");
    cy.contains("h2", "Carrera Intervalos Cardio").should("be.visible");
    cy.contains("h2", "Circuito HIIT Metabólico").should("be.visible");
    cy.contains("article.tarjeta", "Rutina Full Body Fuerza").within(() => {
      cy.contains("strong", "Fuerza").should("exist");
      cy.contains("strong", "45").should("exist");
    });
  });

  it("debería permitir registrar un nuevo plan y seguirlo", () => {
    cy.visit("/entrenamientos");
    cy.contains("Cargando entrenamientos...").should("not.exist");

    cy.get("#titulo-plan").type("Trote nocturno en parque");
    cy.get("#duracion-plan").clear().type("35");
    cy.get("#categoria-plan").select("Cardio");
    cy.get("#calorias-plan").clear().type("320");
    cy.contains("button", "Registrar plan").click();

    cy.contains("h2", "Trote nocturno en parque").should("be.visible");

    cy.contains("article.tarjeta", "Rutina Full Body Fuerza").within(() => {
      cy.contains("button", "Seguir plan").click();
      cy.contains("button", "Siguiendo plan").should("be.visible");
    });

    cy.contains("Planes en seguimiento:").parent().should("contain.text", "1");
  });

  it("debería manejar los errores REST 404 y 500 y recuperar el listado", () => {
    cy.visit("/entrenamientos");
    cy.contains("Cargando entrenamientos...").should("not.exist");

    cy.contains("button", "Simular error 404").click();

    cy.contains('[role="alert"]', "Recurso no encontrado").should("be.visible");
    cy.contains("button", "Reintentar").click();

    cy.contains('[role="alert"]').should("not.exist");
    cy.contains("h2", "Rutina Full Body Fuerza").should("be.visible");

    cy.contains("button", "Simular error 500").click();

    cy.contains('[role="alert"]', "Error interno del servidor").should(
      "be.visible"
    );
    cy.contains("button", "Reintentar").click();

    cy.contains('[role="alert"]').should("not.exist");
    cy.contains("h2", "Rutina Full Body Fuerza").should("be.visible");
  });

  it("debería abrir el detalle GraphQL con ejercicios, repeticiones y calorías", () => {
    cy.visit("/entrenamientos");
    cy.contains("Cargando entrenamientos...").should("not.exist");

    cy.contains("article.tarjeta", "Rutina Full Body Fuerza").within(() => {
      cy.contains("a", "Ver detalle").click();
    });

    cy.location("pathname").should("eq", "/entrenamientos/1");
    cy.contains("Cargando detalle del entrenamiento...").should("be.visible");

    cy.contains("h2", "Rutina Full Body Fuerza").should("be.visible");
    cy.contains("dt", "Categoría").should("be.visible");
    cy.contains("dd", "Fuerza").should("be.visible");
    cy.contains("dd", "45 minutos").should("be.visible");
    cy.contains("dd", "420 kcal").should("be.visible");
    cy.contains("li", "Sentadilla con barra").should("be.visible");
    cy.contains("li", "10-12 repeticiones").should("be.visible");
  });

  it("debería manejar el error GraphQL, recuperarse y mostrar la página 404", () => {
    cy.visit("/entrenamientos/1");
    cy.contains("h2", "Rutina Full Body Fuerza").should("be.visible");

    cy.contains("button", "Simular error GraphQL").click();

    cy.contains(
      '[role="alert"]',
      "No fue posible obtener el detalle del entrenamiento."
    ).should("be.visible");

    cy.contains("button", "Desactivar error simulado").click();

    cy.contains('[role="alert"]').should("not.exist");
    cy.contains("h2", "Rutina Full Body Fuerza").should("be.visible");

    cy.visit("/entrenamientos/999");
    cy.contains('[role="alert"]', "identificador 999").should("be.visible");

    cy.visit("/ruta-inexistente");
    cy.contains("h1", "Página no encontrada").should("be.visible");
    cy.contains("a", "Volver al inicio").click();

    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "Seguimiento de Entrenamientos").should("be.visible");
  });
});