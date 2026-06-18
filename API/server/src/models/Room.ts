import Message from "./Message";
import {
	Table,
	Column,
	Model,
	DataType,
	PrimaryKey,
	HasMany,
	Default,
	AllowNull,
	Min,
	Max,
	NotEmpty,
	BeforeCreate,
} from "sequelize-typescript";
import { RoomAttributes, RoomCreationAttributes } from "../@types/types";
import bcrypt from "bcrypt";

@Table({
	tableName: "rooms",
	underscored: true,
	timestamps: true,
	indexes: [
		{
			unique: true,
			fields: ["name"],
			where: {
				is_active: true,
			},
		},
	],
})
class Room
	extends Model<RoomAttributes, RoomCreationAttributes>
	implements RoomAttributes
{
	@PrimaryKey
	@Default(DataType.UUIDV4)
	@Column(DataType.UUID)
	declare id: string;

	@AllowNull(false)
	@NotEmpty
	@Column(DataType.STRING(50))
	declare name: string;

	@AllowNull(false)
	@Default(true)
	@Column(DataType.BOOLEAN)
	declare isActive: boolean;

	@AllowNull(true)
	@Column(DataType.STRING)
	declare password?: string | null;

	@AllowNull(true)
	@Column(DataType.TEXT)
	declare description?: string | null;

	@AllowNull(false)
	@Min(2)
	@Max(50)
	@Default(5)
	@Column(DataType.INTEGER)
	declare capacity: number;

	@Column(DataType.DATE)
	declare createdAt: Date;

	@Column(DataType.DATE)
	declare updatedAt: Date;

	@HasMany(() => Message)
	messages!: Message[];

	@BeforeCreate
	static async hashPassword(instance: Room) {
		if (instance.password) {
			const salt = await bcrypt.genSalt(12);
			instance.password = await bcrypt.hash(instance.password, salt);
		}
	}
}

export default Room;
