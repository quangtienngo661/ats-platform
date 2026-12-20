# -*- coding: utf-8 -*-
"""Builds the Đồ án 2 report from the owner's Đồ án 1 report: cover, styles, numbering, page setup and
tables of contents come from that file, the body from content_*.py.

Usage: python build_report.py <DA1 report.docx> <output.docx>
Then open the result in Word and update all fields (finish_report.ps1 does it and exports a PDF).
"""
import copy
import io
import re
import sys
from pathlib import Path

import docx
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt
from docx.text.paragraph import Paragraph
from PIL import Image

from content_1_2 import CHAPTER_1, CHAPTER_2, SUMMARY
from content_3 import CHAPTER_3
from content_4_5 import CHAPTER_4, CHAPTER_5, REFERENCES

HERE = Path(__file__).resolve().parent
TITLE = 'PHÁT TRIỂN WEBSITE QUẢN LÝ TUYỂN DỤNG TÍCH HỢP PHỎNG VẤN THỬ VÀ SÀNG LỌC ỨNG VIÊN BẰNG TRÍ TUỆ NHÂN TẠO'
TITLE_IN_TEXT = '“Phát triển website quản lý tuyển dụng tích hợp phỏng vấn thử và sàng lọc ứng viên bằng trí tuệ nhân tạo”'

# Where the Đồ án 1 report keeps the parts this script reuses (index in the document body).
COVER_PROJECT, COVER_TITLE, COVER_DATE, THANKS_TITLE = 6, 7, 14, 16
SUMMARY_FIRST, CH5_LAST, REFERENCES_TITLE = 116, 707, 708
# Chapter 1 and the later chapters use two different numbering lists in the template.
SAMPLE = {'H1': 127, 'H1+': 209, 'H2': 129, 'H3': 134, 'H4': 371, 'P': 131, 'B': 147, 'FIGCAP': 214, 'TABCAP': 205, 'REF': 709}
EXPECTED = {COVER_PROJECT: 'ĐỒ ÁN 1', 115: 'TÓM TẮT ĐỀ TÀI', 127: 'GIỚI THIỆU ĐỀ TÀI', REFERENCES_TITLE: 'TÀI LIỆU THAM KHẢO'}

# Share of a screenshot's height to keep, for the screens that end in empty space.
KEEP_TOP = {
    'guest-job-detail': .96, 'candidate-cvs': .52, 'candidate-application-detail': .56, 'candidate-interviews': .48, 'room-waiting': .70,
    'candidate-mock-interview': .82, 'recruiter-jobs': .76, 'recruiter-evaluation': .78, 'org-departments': .46, 'org-recruiters': .75,
    'admin-topics': .65, 'recruiter-interviews': .62, 'copilot-dialog': .74, 'recruiter-score-review': .82,
}

source, output = sys.argv[1], sys.argv[2]
doc = docx.Document(source)
body = doc.element.body
old = list(body)
for index, expected in EXPECTED.items():
    found = Paragraph(old[index], doc).text.strip()
    if found != expected:
        raise SystemExit(f'Unexpected template: element {index} is {found!r}, not {expected!r}')

samples = {k: copy.deepcopy(old[i]) for k, i in SAMPLE.items()}
for s in samples.values():  # a sample only lends its paragraph properties
    for sect in s.findall('.//' + qn('w:sectPr')):
        sect.getparent().remove(sect)


def set_text(index, text):
    """Replaces a paragraph's text and keeps the format of its first run that has text."""
    runs = [r for r in old[index].iter(qn('w:r')) if r.find(qn('w:t')) is not None]
    for t in runs[0].findall(qn('w:t'))[1:]:
        runs[0].remove(t)
    t = runs[0].find(qn('w:t'))
    t.text = text
    t.set(qn('xml:space'), 'preserve')
    for r in runs[1:]:
        r.getparent().remove(r)


set_text(COVER_PROJECT, 'ĐỒ ÁN 2')
set_text(COVER_TITLE, TITLE)
set_text(COVER_DATE, 'TP. Hồ Chí Minh, tháng 12 năm 2026')
thanks = Paragraph(old[THANKS_TITLE], doc).text
set_text(THANKS_TITLE, re.sub('“.*?”', TITLE_IN_TEXT, thanks))

chapter_section = old[CH5_LAST].find('.//' + qn('w:sectPr'))
anchor = old[REFERENCES_TITLE]
for element in old[SUMMARY_FIRST:CH5_LAST + 1]:
    if element is not old[126]:
        body.remove(element)
body.remove(old[126])
for element in old[REFERENCES_TITLE + 1:-1]:
    body.remove(element)


def image(path):
    """The picture, without the empty lower part of some screenshots."""
    keep = KEEP_TOP.get(Path(path).stem)
    if not keep:
        return str(HERE / path)
    with Image.open(HERE / path) as source_image:
        width, height = source_image.size
        buffer = io.BytesIO()
        source_image.crop((0, 0, width, int(height * keep))).save(buffer, 'PNG')
    buffer.seek(0)
    return buffer


class Writer:
    def __init__(self, before):
        self.before = before
        self.last = None
        self.chapters = 0

    def add(self, element):
        self.before.addprevious(element)
        self.last = element
        return element

    def para(self, kind):
        p = OxmlElement('w:p')
        ppr = samples[kind].find(qn('w:pPr'))
        if ppr is not None:
            p.append(copy.deepcopy(ppr))
        self.add(p)
        return Paragraph(p, doc)

    def rich(self, paragraph, text, size=None):
        for i, part in enumerate(re.split(r'\*\*(.+?)\*\*', text)):
            if part:
                run = paragraph.add_run(part)
                run.bold = True if i % 2 else None
                if size:
                    run.font.size = Pt(size)
        return paragraph

    def field(self, paragraph, instr, shown):
        f = OxmlElement('w:fldSimple')
        f.set(qn('w:instr'), instr)
        r = OxmlElement('w:r')
        t = OxmlElement('w:t')
        t.text = shown
        r.append(t)
        f.append(r)
        paragraph._p.append(f)

    def caption(self, label, text):
        p = self.para('FIGCAP' if label == 'Hình' else 'TABCAP')
        p.add_run(f'{label} ')
        self.field(p, r' STYLEREF 1 \s ', '1')
        p.add_run('.')
        self.field(p, rf' SEQ {label} \* ARABIC \s 1 ', '1')
        p.add_run(f': {text}')
        # A figure's caption belongs to the picture above it, a table's to the table below it.
        p.paragraph_format.space_before = Pt(2 if label == 'Hình' else 8)
        p.paragraph_format.space_after = Pt(10 if label == 'Hình' else 4)
        return p

    def figure(self, path, caption, width):
        p = self.para('FIGCAP')
        p.paragraph_format.keep_with_next = True
        picture = p.add_run().add_picture(image(path), width=Cm(width))
        if picture.height > Cm(19.5):  # leave room for the caption on the page
            picture.width, picture.height = int(picture.width * Cm(19.5) / picture.height), Cm(19.5)
        picture._inline.docPr.set('descr', caption)
        self.caption('Hình', caption)

    def table(self, header, rows, widths, first_bold=False):
        if any(len(r) != len(widths) for r in rows):
            raise SystemExit(f'Row length differs from the column count in table {header}')
        t = doc.add_table(rows=0, cols=len(widths))
        t.style = 'Table Grid'
        t.autofit = False
        for grid, w in zip(t._tbl.tblGrid.findall(qn('w:gridCol')), widths):
            grid.set(qn('w:w'), str(w))
        for index, cells in enumerate(([header] if header else []) + rows):
            row = t.add_row()
            props = row._tr.get_or_add_trPr()
            props.append(OxmlElement('w:cantSplit'))
            is_header = bool(header) and index == 0
            if is_header:
                props.append(OxmlElement('w:tblHeader'))
            for col, (cell, text) in enumerate(zip(row.cells, cells)):
                cell.width = docx.shared.Twips(widths[col])
                for k, part in enumerate(str(text).split('\n')):
                    p = cell.paragraphs[0] if k == 0 else cell.add_paragraph()
                    p.paragraph_format.space_before = p.paragraph_format.space_after = Pt(2)
                    p.paragraph_format.line_spacing = 1.15
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER if is_header else WD_ALIGN_PARAGRAPH.LEFT
                    self.rich(p, part, 12)
                    if is_header or (first_bold and col == 0):
                        for run in p.runs:
                            run.bold = True
                if is_header:
                    shade = OxmlElement('w:shd')
                    for key, value in (('val', 'clear'), ('color', 'auto'), ('fill', 'E7ECF3')):
                        shade.set(qn(f'w:{key}'), value)
                    cell._tc.get_or_add_tcPr().append(shade)
        self.add(t._tbl)
        spacer = self.para('P')  # keeps two tables, or a table and the next text, apart
        spacer.paragraph_format.space_before = spacer.paragraph_format.space_after = Pt(0)
        spacer.paragraph_format.line_spacing = Pt(8)

    def write(self, blocks):
        for kind, *args in blocks:
            if kind in ('H1', 'H2', 'H3', 'H4'):
                p = self.para('H1+' if kind == 'H1' and self.chapters else kind)
                self.chapters += kind == 'H1'
                p.add_run(args[0] if kind == 'H1' else f' {args[0]}')
                p.paragraph_format.keep_with_next = True
                if kind == 'H1':
                    p.paragraph_format.page_break_before = True
            elif kind == 'P':
                p = self.rich(self.para('P'), args[0])
                if args[0].rstrip('*').endswith(':'):
                    p.paragraph_format.keep_with_next = True
            elif kind == 'B':
                for item in args[0]:
                    self.rich(self.para('B'), item)
            elif kind == 'CODE':
                for i, code in enumerate(args[0].split('\n')):
                    p = self.para('P')
                    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                    p.paragraph_format.left_indent = Cm(1)
                    p.paragraph_format.keep_with_next = True
                    p.paragraph_format.space_before = p.paragraph_format.space_after = Pt(0)
                    p.paragraph_format.line_spacing = 1.1
                    for attribute in ('w:beforeLines', 'w:afterLines'):
                        p._p.pPr.find(qn('w:spacing')).attrib.pop(qn(attribute), None)
                    run = p.add_run(code)
                    run.font.name = 'Consolas'
                    run._r.rPr.rFonts.set(qn('w:cs'), 'Consolas')
                    run.font.size = Pt(11)
            elif kind == 'FIG':
                self.figure(*args)
            elif kind == 'TAB':
                self.caption('Bảng', args[0]).paragraph_format.keep_with_next = True
                self.table(*args[1:])
            elif kind == 'SPEC':
                self.caption('Bảng', args[0]).paragraph_format.keep_with_next = True
                self.table(None, args[1], [2100, 6600], first_bold=True)
            elif kind == 'DB':
                self.caption('Bảng', args[0]).paragraph_format.keep_with_next = True
                numbered = [[str(i), *r] for i, r in enumerate(args[1], 1)]
                self.table(['STT', 'Tên thuộc tính', 'Kiểu', 'Ràng buộc', 'Ý nghĩa'], numbered, [750, 2750, 2080, 1350, 1770])
            else:
                raise SystemExit(f'Unknown block {kind}')


w = Writer(anchor)
w.write(SUMMARY)
for chapter in (CHAPTER_1, CHAPTER_2, CHAPTER_3, CHAPTER_4, CHAPTER_5):
    w.write(chapter)
w.last.find(qn('w:pPr')).append(chapter_section)  # ends the numbered-page section, as in the template

tail = Writer(body.find(qn('w:sectPr')))
for i, reference in enumerate(REFERENCES, 1):
    p = tail.para('REF')
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.add_run(f'[{i}] {reference}').font.size = Pt(13)

# Drop the pictures of the Đồ án 1 body that nothing shows any more.
xml = body.xml
for rel_id, rel in list(doc.part.rels.items()):
    if rel.reltype.endswith('/image') and f'"{rel_id}"' not in xml:
        del doc.part.rels[rel_id]

doc.core_properties.title = 'Báo cáo Đồ án 2 – ATS Platform'
doc.save(output)
print('saved', output)
