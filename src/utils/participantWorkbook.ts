import ExcelJS from 'exceljs';

import type { AssessmentType } from '@/services/assessments';
import { learningContent, type Participant } from '@/services/learning';

const navy = '263653';
const lavender = 'EAE5F6';
const pale = 'F7F5F1';
const line = 'E3DFD8';
const white = 'FFFFFF';

function formatWib(value: string | null | undefined): string {
  if (!value || !Number.isFinite(Date.parse(value))) return '';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(value));
}

function setTableLayout(sheet: ExcelJS.Worksheet, title: string, widths: number[], exportedAt: Date): void {
  const lastColumn = widths.length;
  sheet.mergeCells(1, 1, 1, lastColumn);
  const heading = sheet.getCell(1, 1);
  heading.value = title;
  heading.font = { name: 'Aptos Display', size: 18, bold: true, color: { argb: white } };
  heading.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: navy } };
  heading.alignment = { vertical: 'middle' };
  sheet.getRow(1).height = 34;

  sheet.mergeCells(2, 1, 2, lastColumn);
  const subtitle = sheet.getCell(2, 1);
  subtitle.value = `TAMARA · Diekspor ${formatWib(exportedAt.toISOString())} WIB · ${sheet.name}`;
  subtitle.font = { name: 'Aptos', size: 10, color: { argb: navy }, italic: true };
  subtitle.alignment = { vertical: 'middle' };
  sheet.getRow(2).height = 22;

  sheet.getRow(3).height = 8;
  sheet.getRow(4).height = 34;
  sheet.views = [{ state: 'frozen', xSplit: 3, ySplit: 4, topLeftCell: 'D5', activeCell: 'D5' }];
  widths.forEach((width, index) => (sheet.getColumn(index + 1).width = width));
}

function addHeader(sheet: ExcelJS.Worksheet, labels: string[]): void {
  const row = sheet.getRow(4);
  row.values = labels;
  row.eachCell((cell) => {
    cell.font = { name: 'Aptos', size: 10, bold: true, color: { argb: navy } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: lavender } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    cell.border = { bottom: { style: 'medium', color: { argb: navy } } };
  });
}

function addBodyRows(sheet: ExcelJS.Worksheet, rows: (string | number | boolean | null)[][]): void {
  for (const [index, values] of rows.entries()) {
    const row = sheet.addRow(values);
    row.height = 25;
    row.eachCell((cell) => {
      cell.font = { name: 'Aptos', size: 10, color: { argb: navy } };
      cell.alignment = { vertical: 'top', wrapText: true };
      cell.border = { bottom: { style: 'hair', color: { argb: line } } };
      if (index % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: pale } };
    });
  }
  sheet.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4, column: sheet.columnCount } };
}

export async function createParticipantWorkbook(
  people: Participant[],
  statusOf: (person: Participant) => string,
  exportedAt = new Date(),
): Promise<Blob> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'TAMARA';
  workbook.subject = 'Rekap peserta dan evaluasi';
  workbook.title = 'Rekap peserta TAMARA';
  workbook.created = exportedAt;
  workbook.modified = exportedAt;
  workbook.views = [{ x: 0, y: 0, width: 18000, height: 9000, firstSheet: 0, activeTab: 0, visibility: 'visible' }];

  const summary = workbook.addWorksheet('Rekap peserta');
  const summaryHeaders = [
    'UID',
    'Nama',
    'Email',
    'Status peserta',
    'Pre-test · pengetahuan (0–100)',
    'Pre-test · sikap (10–40)',
    'Pre-test · waktu pengiriman (WIB)',
    'Post-test · pengetahuan (0–100)',
    'Post-test · sikap (10–40)',
    'Post-test · waktu pengiriman (WIB)',
    'Jadwal post-test (WIB)',
    'Modul selesai',
    'Waktu modul selesai (WIB)',
    'Video selesai',
    'Waktu video selesai (WIB)',
    'E-poster selesai',
    'Waktu e-poster selesai (WIB)',
    'Bukti e-poster',
    'Simulasi',
    'Waktu keputusan simulasi (WIB)',
    'Halaman buku terakhir',
    'Halaman buku dikunjungi',
    'Total halaman buku',
    'Nomor halaman yang dikunjungi',
    'Misi selesai',
    'Nomor misi selesai',
  ];
  setTableLayout(summary, 'Rekap Data Peserta', summaryHeaders.map((_, index) => (index < 3 ? 24 : 19)), exportedAt);
  addHeader(summary, summaryHeaders);
  addBodyRows(
    summary,
    people.map((person) => {
      const learning = person.learning;
      const progress = learning.flipbook?.progress;
      return [
        person.id,
        person.name,
        person.email,
        statusOf(person),
        learning.submissions.pretest?.knowledgeScore ?? learning.pre,
        learning.submissions.pretest?.attitudeScore ?? null,
        formatWib(learning.submissions.pretest?.submittedAt),
        learning.submissions.posttest?.knowledgeScore ?? learning.post,
        learning.submissions.posttest?.attitudeScore ?? null,
        formatWib(learning.submissions.posttest?.submittedAt),
        formatWib(learning.schedule),
        learning.media.module ? 'Ya' : 'Belum',
        formatWib(learning.mediaConfirmedAt.module),
        learning.media.video ? 'Ya' : 'Belum',
        formatWib(learning.mediaConfirmedAt.video),
        learning.media.poster ? 'Ya' : 'Belum',
        formatWib(learning.mediaConfirmedAt.poster),
        learning.posterCompletion === 'demo-placeholder'
          ? 'Placeholder demo'
          : learning.media.poster
            ? 'Instrumen sebelumnya'
            : '',
        learning.ai === 'completed' ? 'Selesai' : learning.ai === 'skipped' ? 'Dilewati' : 'Belum dipilih',
        formatWib(learning.aiDecidedAt),
        progress?.page ?? null,
        progress?.visited.length ?? null,
        progress?.total ?? null,
        progress?.visited.join(', ') ?? '',
        progress?.missions.length ?? null,
        progress?.missions.join(', ') ?? '',
      ];
    }),
  );

  const answers = workbook.addWorksheet('Jawaban evaluasi');
  const types: AssessmentType[] = ['pretest', 'posttest'];
  const questionHeaders = learningContent.assessment.questions.map(
    (question) => `P${String(question.number).padStart(2, '0')} · ${question.section === 'knowledge' ? 'Pengetahuan' : 'Sikap'}`,
  );
  const answerHeaders = [
    'UID',
    'Nama',
    'Email',
    'Jenis evaluasi',
    'Status data',
    'Versi instrumen',
    'Skor pengetahuan (0–100)',
    'Jawaban benar',
    'Jumlah soal pengetahuan',
    'Skor sikap (10–40)',
    'Waktu pengiriman (WIB)',
    'Sumber waktu',
    ...questionHeaders,
  ];
  setTableLayout(answers, 'Rincian Jawaban Evaluasi', answerHeaders.map((_, index) => (index < 3 ? 24 : index < 12 ? 20 : 34)), exportedAt);
  addHeader(answers, answerHeaders);
  addBodyRows(
    answers,
    people.flatMap((person) =>
      types.map((type) => {
        const submission = person.learning.submissions[type];
        const legacyScore = person.learning[type === 'pretest' ? 'pre' : 'post'];
        const currentInstrument = submission?.instrumentVersion === learningContent.assessment.version;
        return [
          person.id,
          person.name,
          person.email,
          type === 'pretest' ? 'Pre-test' : 'Post-test',
          submission ? 'Tersedia' : legacyScore !== null ? 'Instrumen sebelumnya' : 'Belum dikirim',
          submission?.instrumentVersion ?? person.learning.assessmentVersions?.[type] ?? '',
          submission?.knowledgeScore ?? legacyScore,
          submission?.knowledgeCorrect ?? null,
          submission?.knowledgeTotal ?? null,
          submission?.attitudeScore ?? null,
          formatWib(submission?.submittedAt),
          submission?.timestampSource ?? '',
          ...learningContent.assessment.questions.map((question, index) =>
            currentInstrument ? (question.options[submission?.answers[index] ?? -1] ?? '') : '',
          ),
        ];
      }),
    ),
  );

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
