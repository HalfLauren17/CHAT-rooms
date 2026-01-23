import { roomCreationSchema } from "../../schemas/roomSchema";

describe("Room Schema Validation", () => {
	it("deve validar a sala corretamente", () => {
		const input = {
			name: "teste",
			capacity: 5,
			password: "123",
		};

		const result = roomCreationSchema.safeParse(input);
		expect(result.success).toBe(true);
	});

	it("deve rejeitar uma sala sem nome", () => {
		const input = {
			name: "",
			capacity: 5,
			password: "123",
		};

		const result = roomCreationSchema.safeParse(input);
		expect(result.success).toBe(false);

		if (!result.success) {
			expect(result.error.issues[0]!.message).toBe("O nome da sala é obrigatório!");
		}
	});

	it("deve aparar o nome automaticamente", () => {
		const input = {
			name: "   teste   ",
			capacity: 10,
		};

		const result = roomCreationSchema.safeParse(input);

		if (result.success) {
			expect(result.data.name).toBe("teste");
		}
	});

	it("deve rejeitar um sala com a capacidade de tipo errado", () => {
		const input = {
			name: "teste",
			capacity: "teste",
		};

		const result = roomCreationSchema.safeParse(input);
		expect(result.success).toBe(false);

		if (!result.success) {
			expect(result.error.issues[0]!.message).toBe(
				"A capacidade deve ser um número inteiro!"
			);
		}
	});

	it("deve rejeitar um sala com a capacidade menor que 2", () => {
		const input = {
			name: "teste",
			capacity: -1,
		};

		const result = roomCreationSchema.safeParse(input);
		expect(result.success).toBe(false);

		if (!result.success) {
			expect(result.error.issues[0]!.message).toBe("A capacidade mínima da sala é 2!");
		}
	});

	it("deve rejeitar um sala com a senha de tipo errado", () => {
		const input = {
			name: "teste",
			capacity: 5,
			password: 123,
		};

		const result = roomCreationSchema.safeParse(input);
		expect(result.success).toBe(false);

		if (!result.success) {
			expect(result.error.issues[0]!.message).toBe("A senha deve ser uma string!");
		}
	});
});
