describe("graphql/endpoint", () => {
  afterEach(() => {
    process.env.BASE_URL = "/";
    jest.resetModules();
  });

  it("debería construir /graphql cuando BASE_URL es la raíz", () => {
    process.env.BASE_URL = "/";
    jest.resetModules();

    const { GRAPHQL_ENDPOINT } = require("../endpoint");

    expect(GRAPHQL_ENDPOINT).toBe("/graphql");
  });

  it("debería respetar una publicación bajo subruta", () => {
    process.env.BASE_URL = "/subruta/";
    jest.resetModules();

    const { GRAPHQL_ENDPOINT } = require("../endpoint");

    expect(GRAPHQL_ENDPOINT).toBe("/subruta/graphql");
  });
});
