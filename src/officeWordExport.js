import {
  AlignmentType, BorderStyle, Document, HeadingLevel, ImageRun, LevelFormat, Packer,
  Paragraph, Table, TableCell, TableRow, TextRun, WidthType,
} from 'docx'

const headingStyles = [null, HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3]

function inlineRun(node, isHeader) {
  if (node.type === 'hardBreak') return new TextRun({ break: 1 })
  const marks = new Set(node.marks?.map(({ type }) => type))
  return new TextRun({
    text: node.text ?? '',
    bold: isHeader || marks.has('bold'),
    italics: marks.has('italic'),
    underline: marks.has('underline') ? {} : undefined,
    strike: marks.has('strike'),
  })
}

function imageParagraph({ attrs }) {
  const image = /^data:image\/(png|jpeg);base64,([a-z\d+/]+=*)$/i.exec(attrs.src)
  if (!image) return new Paragraph(attrs.alt ?? '')
  const width = Number(attrs.width) || 320
  const height = Number(attrs.height) || 240
  const scale = Math.min(1, 560 / width, 750 / height)
  return new Paragraph({
    children: [new ImageRun({
      type: image[1].toLowerCase() === 'jpeg' ? 'jpg' : 'png',
      data: Uint8Array.from(atob(image[2]), (byte) => byte.charCodeAt(0)),
      transformation: { width: Math.round(width * scale), height: Math.round(height * scale) },
    })],
  })
}

export async function downloadWord(title, content, design) {
  const config = []
  const lineBorder = { style: BorderStyle.SINGLE, size: 4, color: design.rule, space: 4 }

  function blocks(nodes = [], depth = 0, listStyle, isHeader = false) {
    return nodes.flatMap((node, index) => {
      if (node.type === 'taskList') {
        return node.content.flatMap((item) => blocks(item.content, depth, {
          checkbox: item.attrs?.checked ? '☑' : '☐',
          indent: { left: 360, hanging: 360 },
        }))
      }
      if (node.type === 'bulletList' || node.type === 'orderedList') {
        const level = Math.min(depth, 8)
        let numbering
        if (node.type === 'orderedList') {
          numbering = `office-list-${config.length + 1}`
          config.push({
            reference: numbering,
            levels: [{
              level: 0, format: LevelFormat.DECIMAL, text: '%1.', start: node.attrs?.start ?? 1,
              alignment: AlignmentType.START,
              style: { paragraph: { indent: { left: 720 + level * 360, hanging: 360 } } },
            }],
          })
        }
        return node.content.flatMap((item) => blocks(item.content, depth + 1,
          numbering ? { numbering: { reference: numbering, level: 0 } } : { bullet: { level } }))
      }
      if (node.type === 'image') return imageParagraph(node)
      if (node.type === 'table') {
        return new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          margins: { top: 95, bottom: 95, left: 125, right: 125 },
          rows: node.content.map((row) => new TableRow({
            tableHeader: row.content.every((cell) => cell.type === 'tableHeader'),
            cantSplit: true,
            children: row.content.map((cell) => new TableCell({
              children: blocks(cell.content, depth, undefined, cell.type === 'tableHeader'),
              columnSpan: cell.attrs?.colspan,
              rowSpan: cell.attrs?.rowspan,
              shading: cell.type === 'tableHeader' ? { fill: design.tint } : undefined,
            })),
          })),
        })
      }
      const { checkbox, ...style } = index === 0 ? listStyle ?? {} : {}
      const runs = (node.content ?? []).map((inline) => inlineRun(inline, isHeader))
      if (checkbox) runs.unshift(new TextRun({ text: checkbox + '  ', font: 'Segoe UI Symbol' }))
      return new Paragraph({
        ...style,
        heading: node.type === 'heading' ? headingStyles[node.attrs.level] : undefined,
        alignment: node.attrs?.textAlign ?? (index === 0 && node.type === 'heading' && node.attrs.level === 1 ? design.titleAlignment : undefined),
        border: node.attrs?.writingLine ? { bottom: lineBorder, between: lineBorder }
          : node.type === 'heading' && node.attrs.level === 1 && design.family !== 'plain'
            ? { bottom: { ...lineBorder, color: design.accent, size: 8 } } : undefined,
        spacing: node.attrs?.writingLine ? { before: 80, after: 140 } : undefined,
        children: runs,
      })
    })
  }

  const children = blocks(content.content)
  const file = new Document({
    numbering: { config },
    styles: { default: {
      document: { run: { font: 'Calibri', size: 22, color: '243247' }, paragraph: { spacing: { after: 115 } } },
      heading1: { run: { font: design.titleFont, size: 48, bold: true, color: design.accent },
        paragraph: { spacing: { before: 60, after: 255 }, keepNext: true } },
      heading2: { run: { font: 'Calibri', size: 27, bold: true, color: design.accent },
        paragraph: { spacing: { before: 225, after: 95 }, keepNext: true } },
      heading3: { run: { font: 'Calibri', size: 23, bold: true, color: '243247' },
        paragraph: { spacing: { before: 165, after: 60 }, keepNext: true } },
    } },
    sections: [{ properties: { page: { margin: { top: 850, bottom: 850, left: 1000, right: 1000 } } }, children }],
  })
  const url = URL.createObjectURL(await Packer.toBlob(file))
  const link = document.createElement('a')
  link.href = url
  const filename = title.trim().replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').replace(/\.docx$/i, '').slice(0, 90)
  link.download = `${filename || 'WZXU document'}.docx`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
