import {
  Entity,
  BaseEntity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum status {
  CREATED = 'CREATED',
  ON_GOING = 'ON_GOING',
  COMPLETED = 'COMPLETED',
  PROBLEM = 'PROBLEM',
}

export enum priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

@Entity('uas')
export class Uas extends BaseEntity {
  @PrimaryGeneratedColumn() // auto-increment integer
  id: number;

  @Column({ length: 100 })
  title: string;

  @Column()
  assign_to: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: status,
  })
  status: status;

  @Column({
    type: 'enum',
    enum: priority,
  })
  priority: priority;

  @Column({ type: 'timestamp' })
  due_date: Date;

  @Column({
    type: 'text',
    nullable: true,
  })
  problem_desc: string | null;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;
}
