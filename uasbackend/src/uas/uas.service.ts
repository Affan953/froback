import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Uas, status, priority } from './uas.entity';
import { CreateUasDto, UpdateUasDto } from './uas.dto';
import { title } from 'process';

@Injectable()
export class UasService {
  constructor(
    @InjectRepository(Uas)
    private readonly repo: Repository<Uas>,
  ) {}

  private validateDueDate(date: any) {
    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) throw new BadRequestException('due_date tidak valid');
    if (parsed.getTime() <= Date.now()) throw new BadRequestException('due_date harus di masa depan');
  }

  private validateProblemConsistency(stat: status, problemDesc?: string | null) {
    if (stat === status.PROBLEM) {
      if (!problemDesc || problemDesc.trim() === '') {
        throw new BadRequestException('problem_desc wajib diisi jika status = PROBLEM');
      }
    } else if (problemDesc && problemDesc.trim() !== '') {
      throw new BadRequestException('problem_desc harus kosong jika status bukan PROBLEM');
    }
  }

  async create(payload: CreateUasDto) {
    this.validateDueDate(payload.due_date);
    this.validateProblemConsistency(payload.status, payload.problem_desc);

    const entity = this.repo.create({
      ...payload,
      due_date: new Date(payload.due_date),
      problem_desc: payload.problem_desc ?? null,
    });

    const saved = await this.repo.save(entity);
    return { message: 'Tugas berhasil ditambahkan', data: saved };
  }

  async createMany(payload: { data: CreateUasDto[] }) {
    if (!payload?.data || !Array.isArray(payload.data)) throw new BadRequestException('payload.data harus array');

    let success = 0;
    let failed = 0;

    for (const item of payload.data) {
      try {
        this.validateDueDate(item.due_date);
        this.validateProblemConsistency(item.status, item.problem_desc);
        await this.repo.save(this.repo.create({ ...item, due_date: new Date(item.due_date), problem_desc: item.problem_desc ?? null }));
        success++;
      } catch {
        failed++;
      }
    }

    return { message: `Berhasil: ${success}, Gagal: ${failed}` };
  }

  async findTasks(query: any) {
    const { search, status: qStatus, priority: qPriority, title: qtitle, description: qdescription, id: qid, page = 1, limit = 50 } = query;
    const where: any = {};
    const keyword: any[] = [];

    // if (search) {
    //   keyword.push({ title: Like(`%${search}%`) }, { description: Like(`%${search}%`) });
    // }
    if (qStatus) where.status = qStatus;
    if (qPriority) where.priority = qPriority;
    if (qtitle) where.title = qtitle;
    if (qdescription) where.description = qdescription;
    if (qid) where.id = Number(qid);

    const take = Number(limit);
    const skip = (Number(page) - 1) * take;

    const [data, total] = await this.repo.findAndCount({
      where: search ? keyword : where,
      take,
      skip,
      order: { created_at: 'DESC' },
    });

    return { message: 'Data tugas berhasil diambil', data, meta: { total, totalPages: Math.ceil(total / take), page: Number(page), limit: take } };
  }

  async findOne(id: number) {
    const task = await this.repo.findOne({ where: { id } });
    if (!task) throw new NotFoundException(`Tugas dengan ID ${id} tidak ditemukan`);
    return { message: 'Detail tugas ditemukan', data: task };
  }

  async update(id: number, payload: UpdateUasDto) {
    const oldData = await this.repo.findOne({ where: { id } });
    if (!oldData) throw new NotFoundException('Tugas tidak ditemukan');

    if (payload.due_date) this.validateDueDate(payload.due_date);
    const newStatus = payload.status ?? oldData.status;
    const newProblem = payload.problem_desc ?? oldData.problem_desc;
    this.validateProblemConsistency(newStatus, newProblem);

    const updatedPayload: any = { ...payload, updated_at: new Date() };
    if (payload.status && payload.status !== status.PROBLEM) updatedPayload.problem_desc = null;

    await this.repo.update({ id }, updatedPayload);
    const updated = await this.repo.findOne({ where: { id } });
    return { message: 'Tugas berhasil diperbarui', data: updated };
  }

  async remove(id: number) {
    const del = await this.repo.delete(id);
    if (!del.affected) throw new NotFoundException(`Tugas dengan ID ${id} tidak ditemukan`);
    return { message: 'Tugas berhasil dihapus', data: del };
  }
}
