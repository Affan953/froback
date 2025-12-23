import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsEnum,
  IsDateString,
  IsOptional,
  ValidateIf,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { status, priority } from './uas.entity';

// CREATE DTO
export class CreateUasDto {
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul tidak boleh kosong' })
  @MaxLength(100, { message: 'Judul tidak boleh lebih dari 100 karakter' })
  title: string;

  @IsString({ message: 'Penanggung jawab harus berupa teks' })
  @IsNotEmpty({ message: 'Field assign_to wajib diisi' })
  assign_to: string;

  @IsString({ message: 'Deskripsi harus berupa teks' })
  @IsNotEmpty({ message: 'Deskripsi tidak boleh kosong' })
  description: string;

  @IsEnum(status, {
    message:
      'Status tidak valid. Pilihan yang tersedia: CREATED, ON_GOING, COMPLETED, PROBLEM',
  })
  @IsNotEmpty({ message: 'Status harus diisi' })
  status: status;

  @IsEnum(priority, {
    message: 'Prioritas tidak valid. Gunakan: LOW, MEDIUM, HIGH, CRITICAL',
  })
  @IsNotEmpty({ message: 'Prioritas wajib diisi' })
  priority: priority;

  @IsDateString({}, { message: 'Format due_date harus tanggal ISO (YYYY-MM-DD)' })
  @IsNotEmpty({ message: 'due_date wajib diisi' })
  due_date: Date;

  @ValidateIf((obj) => obj.status === status.PROBLEM)
  @IsNotEmpty({ message: 'Deskripsi masalah diperlukan jika status PROBLEM' })
  @IsString({ message: 'problem_desc harus berupa teks' })
  problem_desc?: string | null;
}

// UPDATE DTO
export class UpdateUasDto {
  @IsOptional()
  @IsString({ message: 'Judul harus berupa teks' })
  @MaxLength(100, { message: 'Judul maksimal 100 karakter' })
  title?: string;

  @IsOptional()
  @IsString({ message: 'assign_to harus berupa teks' })
  assign_to?: string;

  @IsOptional()
  @IsString({ message: 'Deskripsi harus berupa teks' })
  description?: string;

  @IsOptional()
  @IsEnum(status, {
    message:
      'Status tidak valid. Gunakan salah satu: CREATED, ON_GOING, COMPLETED, PROBLEM',
  })
  status?: status;

  @IsOptional()
  @IsEnum(priority, {
    message: 'Prioritas tidak valid. Pilihan: LOW, MEDIUM, HIGH, CRITICAL',
  })
  priority?: priority;

  @IsOptional()
  @IsDateString({}, { message: 'Tanggal harus berformat ISO (YYYY-MM-DD)' })
  due_date?: Date;

  @ValidateIf((obj) => obj.status === status.PROBLEM)
  @IsOptional()
  @IsString({ message: 'problem_desc harus teks' })
  problem_desc?: string | null;
}

// BATCH CREATE DTO
export class BatchCreateUasDto {
  @IsArray({ message: 'Data harus berupa array' })
  @ValidateNested({ each: true })
  @Type(() => CreateUasDto)
  data: CreateUasDto[];
}
