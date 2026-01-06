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
  Unique,
  NotEmpty,
} from "sequelize-typescript";
import { RoomAttributes, RoomCreationAttributes } from "../@types/types";

@Table({ tableName: "rooms", underscored: true, timestamps: true })
class Room
  extends Model<RoomAttributes, RoomCreationAttributes>
  implements RoomAttributes
{
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Unique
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

  @AllowNull(false)
  @Min(2)
  @Column(DataType.INTEGER)
  declare capacity: number;

  @Column(DataType.DATE)
  declare createdAt: Date;

  @Column(DataType.DATE)
  declare updatedAt: Date;

  @HasMany(() => Message)
  messages!: Message[];
}

export default Room;
