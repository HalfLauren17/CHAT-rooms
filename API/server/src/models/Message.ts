import Room from "./Room";
import {
	Table,
	Column,
	Model,
	DataType,
	PrimaryKey,
	ForeignKey,
	BelongsTo,
	Default,
	AllowNull,
	NotEmpty,
} from "sequelize-typescript";
import {
	type MessageType,
	MessageAttributes,
	MessageCreationAttributes,
} from "../@types/types";

@Table({
	tableName: "messages",
	underscored: true,
	timestamps: true,
	updatedAt: false,
	indexes: [
		{
			fields: [
				"room_id",
				{ name: "created_at", order: "DESC" },
				{ name: "id", order: "DESC" },
			],
		},
	],
})
class Message
	extends Model<MessageAttributes, MessageCreationAttributes>
	implements MessageAttributes
{
	@PrimaryKey
	@Default(DataType.UUIDV4)
	@Column(DataType.UUID)
	declare id: string;

	@ForeignKey(() => Room)
	@AllowNull(false)
	@Column(DataType.UUID)
	declare roomId: string;

	@AllowNull(false)
	@NotEmpty
	@Column(DataType.STRING(30))
	declare username: string;

	@AllowNull(false)
	@Column(DataType.STRING(20))
	declare userSignature: string;

	@AllowNull(true)
	@Column(DataType.TEXT)
	declare content: string;

	@AllowNull(true)
	@Column(DataType.TEXT)
	declare fileUrl: string | null;

	@AllowNull(false)
	@Column(DataType.ENUM("text", "image", "gif"))
	declare type: MessageType;

	@Column(DataType.DATE)
	declare createdAt: Date;

	@BelongsTo(() => Room)
	room!: Room;
}

export default Message;
