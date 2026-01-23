import incomingMessageSchema from "../../schemas/incomingMessageSchema";

describe("Message Schema Validation", () => {
	it("deve validar mensagens corretamente", () => {
		const inputMessage1 = {
			type: "chatMessage",
			payload: {
				content: "Teste",
				fileUrl: "https://placehold.co/200X200",
				type: "image",
			},
		};

		const inputMessage2 = {
			type: "userTyping",
			payload: {
				isTyping: false,
			},
		};

		const inputMessage3 = {
			type: "ping",
		};

		const inputMessage4 = {
			type: "chatMessage",
			payload: {
				content: "teste",
				type: "text",
			},
		};

		[inputMessage1, inputMessage2, inputMessage3, inputMessage4].forEach((msg) => {
			const result = incomingMessageSchema.safeParse(msg);
			expect(result.success).toBe(true);
		});
	});

	it("deve invalidar mensagens com tipo não definido", () => {
		const inputMessage1 = {
			type: undefined,
			payload: {
				teste: 123,
			},
		};

		const inputMessage2 = {
			type: 123,
		};

		const inputMessage3 = {
			type: "teste",
		};

		[inputMessage1, inputMessage2, inputMessage3].forEach((msg) => {
			const result = incomingMessageSchema.safeParse(msg);
            expect(result.success).toBe(false);

            if(!result.success){
                expect(result.error.issues[0]!.message).toBe("Tipo da mensagem não indentificado!");
            }
		});
	});

    it("deve rejeitar mensagens de chat com payload incorreto", () => {
        const inputMessage1 = {
            type: "chatMessage",
            payload: undefined
        }
        
        const inputMessage2 = {
            type: "chatMessage",
            payload: {
                content: 123,
                fileUrl: 123,
            }
        }

        const inputMessage3 = {
            type: "chatMessage",
            payload: {
                content: 123,
                fileUrl: 123,
                type: "image"
            }
        }

        const result = incomingMessageSchema.safeParse(inputMessage1);

        expect(result.success).toBe(false)

        if(!result.success){
            expect(result.error.issues[0]!.message).toBe("O tipo do conteúdo da mensagem é desconhecido.");
        }

        const result2 = incomingMessageSchema.safeParse(inputMessage2);
    
        expect(result2.success).toBe(false)

        if(!result2.success){
            expect(result2.error.issues[0]!.message).toBe("O tipo do conteúdo da mensagem é desconhecido.");
        }

        const result3 = incomingMessageSchema.safeParse(inputMessage3);

        expect(result3.success).toBe(false);

        if(!result3.success){
            expect(result3.error.issues[0]!.message).toBe("O conteúdo da mensagem deve ser uma string!");
            expect(result3.error.issues[1]!.message).toBe("URL inválida.");
        }
    });
});