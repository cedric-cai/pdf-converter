"""
PDF处理服务 - FastAPI后端
支持PDF转Word、合并、拆分、压缩等功能
"""
import os
import tempfile
import shutil
import re
from pathlib import Path
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import pdf2docx
from pypdf import PdfReader, PdfWriter
import fitz  # PyMuPDF

# 创建FastAPI应用
app = FastAPI(
    title="PDF Toolkit API",
    description="PDF处理服务API",
    version="1.0.0"
)

# CORS配置 - 允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境应限制为具体域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 临时文件目录
TEMP_DIR = Path(tempfile.gettempdir()) / "pdf-toolkit"
TEMP_DIR.mkdir(exist_ok=True)

# 输出文件目录
OUTPUT_DIR = Path("outputs")
OUTPUT_DIR.mkdir(exist_ok=True)


def generate_filename(prefix: str, extension: str = "pdf") -> str:
    """生成带时间戳的文件名"""
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    return f"{prefix}_{timestamp}.{extension}"


def cleanup_temp_files(*paths: Path):
    """清理临时文件"""
    for path in paths:
        if path.exists():
            try:
                path.unlink()
            except Exception:
                pass


# ==================== 核心API ====================

@app.get("/")
async def root():
    """API根路径"""
    return {
        "message": "PDF Toolkit API 服务运行中",
        "version": "1.0.0",
        "endpoints": {
            "pdf_to_word": "/api/pdf-to-word",
            "pdf_to_excel": "/api/pdf-to-excel",
            "pdf_to_images": "/api/pdf-to-images",
            "pdf_to_markdown": "/api/pdf-to-markdown",
            "word_to_markdown": "/api/word-to-markdown",
            "excel_to_markdown": "/api/excel-to-markdown",
            "merge": "/api/merge",
            "split": "/api/split",
            "compress": "/api/compress",
            "rotate": "/api/rotate"
        }
    }


@app.get("/health")
async def health_check():
    """健康检查"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}


# ==================== PDF转Word ====================

@app.post("/api/pdf-to-word")
async def pdf_to_word(
    file: UploadFile = File(...),
    pages: Optional[str] = Form(default=None)  # 可选：指定页码范围如 "1-5,7,10-15"
):
    """
    PDF转Word文档
    使用pdf2docx库进行转换
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="只支持PDF文件")

    # 保存上传的PDF到临时目录
    temp_pdf = TEMP_DIR / f"input_{datetime.now().strftime('%H%M%S')}.pdf"
    temp_docx = TEMP_DIR / generate_filename("converted", "docx")

    try:
        # 写入上传的PDF
        with open(temp_pdf, "wb") as f:
            content = await file.read()
            f.write(content)

        # 解析页码范围
        page_ranges = None
        if pages:
            page_ranges = parse_page_ranges(pages)

        # 使用pdf2docx转换
        cv = pdf2docx.Converter(str(temp_pdf))
        cv.convert(str(temp_docx), pages=page_ranges)
        cv.close()

        # 返回转换后的文件
        return FileResponse(
            path=str(temp_docx),
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            filename=f"converted_{file.filename.replace('.pdf', '.docx')}"
        )

    except Exception as e:
        cleanup_temp_files(temp_pdf, temp_docx)
        raise HTTPException(status_code=500, detail=f"转换失败: {str(e)}")

    finally:
        # 延迟清理（文件传输完成后）
        # 实际生产环境应使用后台任务清理
        pass


def parse_page_ranges(pages_str: str) -> List[tuple]:
    """解析页码范围字符串"""
    ranges = []
    for part in pages_str.split(','):
        part = part.strip()
        if '-' in part:
            start, end = part.split('-')
            ranges.append((int(start) - 1, int(end) - 1))  # pdf2docx使用0基索引
        else:
            page = int(part) - 1
            ranges.append((page, page))
    return ranges


# ==================== PDF转图片 ====================

@app.post("/api/pdf-to-images")
async def pdf_to_images(
    file: UploadFile = File(...),
    dpi: int = Form(default=150),
    format: str = Form(default="png")
):
    """
    PDF转图片
    使用PyMuPDF将每页转换为图片
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="只支持PDF文件")

    temp_pdf = TEMP_DIR / f"input_{datetime.now().strftime('%H%M%S')}.pdf"

    try:
        # 写入上传的PDF
        with open(temp_pdf, "wb") as f:
            content = await file.read()
            f.write(content)

        # 使用PyMuPDF转换
        doc = fitz.open(str(temp_pdf))
        image_paths = []

        for page_num in range(len(doc)):
            page = doc[page_num]
            # 设置DPI
            mat = fitz.Matrix(dpi / 72, dpi / 72)
            pix = page.get_pixmap(matrix=mat)

            # 保存图片
            image_filename = f"page_{page_num + 1}.{format}"
            image_path = OUTPUT_DIR / image_filename
            pix.save(str(image_path))
            image_paths.append(image_filename)

        doc.close()

        # 返回图片列表
        return JSONResponse({
            "success": True,
            "page_count": len(image_paths),
            "images": image_paths,
            "download_url": "/api/download-images"
        })

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"转换失败: {str(e)}")

    finally:
        cleanup_temp_files(temp_pdf)


# ==================== PDF合并 ====================

@app.post("/api/merge")
async def merge_pdfs(files: List[UploadFile] = File(...)):
    """
    合并多个PDF文件
    """
    if len(files) < 2:
        raise HTTPException(status_code=400, detail="至少需要2个PDF文件")

    temp_files = []
    output_pdf = TEMP_DIR / generate_filename("merged")

    try:
        # 保存所有上传的PDF
        for i, file in enumerate(files):
            if not file.filename.lower().endswith('.pdf'):
                raise HTTPException(status_code=400, detail=f"文件{file.filename}不是PDF格式")
            temp_path = TEMP_DIR / f"merge_input_{i}.pdf"
            with open(temp_path, "wb") as f:
                content = await file.read()
                f.write(content)
            temp_files.append(temp_path)

        # 使用pypdf合并
        writer = PdfWriter()
        for temp_path in temp_files:
            reader = PdfReader(str(temp_path))
            for page in reader.pages:
                writer.add_page(page)

        with open(output_pdf, "wb") as f:
            writer.write(f)

        return FileResponse(
            path=str(output_pdf),
            media_type="application/pdf",
            filename="merged.pdf"
        )

    except Exception as e:
        cleanup_temp_files(*temp_files, output_pdf)
        raise HTTPException(status_code=500, detail=f"合并失败: {str(e)}")


# ==================== PDF拆分 ====================

@app.post("/api/split")
async def split_pdf(
    file: UploadFile = File(...),
    mode: str = Form(default="all")  # all: 每页一个文件, range: 指定范围
):
    """
    拆分PDF文件
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="只支持PDF文件")

    temp_pdf = TEMP_DIR / f"input_{datetime.now().strftime('%H%M%S')}.pdf"

    try:
        with open(temp_pdf, "wb") as f:
            content = await file.read()
            f.write(content)

        reader = PdfReader(str(temp_pdf))
        page_count = len(reader.pages)

        if mode == "all":
            # 每页拆分为单独文件
            split_files = []
            for i in range(page_count):
                writer = PdfWriter()
                writer.add_page(reader.pages[i])
                output_path = OUTPUT_DIR / f"split_page_{i + 1}.pdf"
                with open(output_path, "wb") as f:
                    writer.write(f)
                split_files.append(f"split_page_{i + 1}.pdf")

            return JSONResponse({
                "success": True,
                "page_count": page_count,
                "files": split_files
            })

        else:
            raise HTTPException(status_code=400, detail="暂不支持其他拆分模式")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"拆分失败: {str(e)}")

    finally:
        cleanup_temp_files(temp_pdf)


# ==================== PDF压缩 ====================

@app.post("/api/compress")
async def compress_pdf(
    file: UploadFile = File(...),
    quality: str = Form(default="medium")  # low, medium, high
):
    """
    压缩PDF文件
    使用PyMuPDF进行压缩
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="只支持PDF文件")

    temp_pdf = TEMP_DIR / f"input_{datetime.now().strftime('%H%M%S')}.pdf"
    output_pdf = TEMP_DIR / generate_filename("compressed")

    try:
        with open(temp_pdf, "wb") as f:
            content = await file.read()
            f.write(content)

        # 使用PyMuPDF压缩
        doc = fitz.open(str(temp_pdf))

        # 根据质量设置压缩参数
        if quality == "low":
            # 低质量：大幅压缩图片
            for page in doc:
                for img in page.get_images():
                    # 这里可以进一步处理图片压缩
                    pass
        elif quality == "medium":
            # 中等质量
            pass
        else:
            # 高质量：轻微压缩
            pass

        # 保存压缩后的PDF
        doc.save(str(output_pdf), garbage=4, deflate=True)
        doc.close()

        original_size = temp_pdf.stat().st_size
        compressed_size = output_pdf.stat().st_size
        ratio = (1 - compressed_size / original_size) * 100

        return FileResponse(
            path=str(output_pdf),
            media_type="application/pdf",
            filename=f"compressed_{file.filename}",
            headers={
                "X-Original-Size": str(original_size),
                "X-Compressed-Size": str(compressed_size),
                "X-Compression-Ratio": f"{ratio:.1f}%"
            }
        )

    except Exception as e:
        cleanup_temp_files(temp_pdf, output_pdf)
        raise HTTPException(status_code=500, detail=f"压缩失败: {str(e)}")


# ==================== PDF旋转 ====================

@app.post("/api/rotate")
async def rotate_pdf(
    file: UploadFile = File(...),
    angle: int = Form(default=90)  # 90, 180, 270
):
    """
    旋转PDF页面
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="只支持PDF文件")

    if angle not in [90, 180, 270]:
        raise HTTPException(status_code=400, detail="旋转角度必须是90、180或270度")

    temp_pdf = TEMP_DIR / f"input_{datetime.now().strftime('%H%M%S')}.pdf"
    output_pdf = TEMP_DIR / generate_filename("rotated")

    try:
        with open(temp_pdf, "wb") as f:
            content = await file.read()
            f.write(content)

        # 使用PyMuPDF旋转
        doc = fitz.open(str(temp_pdf))
        for page in doc:
            current_rotation = page.rotation
            page.set_rotation(current_rotation + angle)

        doc.save(str(output_pdf))
        doc.close()

        return FileResponse(
            path=str(output_pdf),
            media_type="application/pdf",
            filename=f"rotated_{angle}_{file.filename}"
        )

    except Exception as e:
        cleanup_temp_files(temp_pdf, output_pdf)
        raise HTTPException(status_code=500, detail=f"旋转失败: {str(e)}")


# ==================== PDF转Markdown ====================

@app.post("/api/pdf-to-markdown")
async def pdf_to_markdown(file: UploadFile = File(...)):
    """
    PDF转Markdown
    使用PyMuPDF提取文本内容并转换为Markdown格式
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="只支持PDF文件")

    temp_pdf = TEMP_DIR / f"input_{datetime.now().strftime('%H%M%S')}.pdf"
    output_md = TEMP_DIR / generate_filename("converted", "md")

    try:
        with open(temp_pdf, "wb") as f:
            content = await file.read()
            f.write(content)

        # 使用PyMuPDF提取文本
        doc = fitz.open(str(temp_pdf))
        markdown_content = []
        
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text()
            
            # 添加页面分隔
            if page_num > 0:
                markdown_content.append("\n---\n")
            
            markdown_content.append(f"## 第 {page_num + 1} 页\n\n")
            
            # 处理文本，尝试识别标题和段落
            lines = text.split('\n')
            for line in lines:
                line = line.strip()
                if line:
                    # 简单的标题识别（大写字母开头或较短行）
                    if len(line) < 50 and line[0].isupper() and not line.endswith('.'):
                        markdown_content.append(f"### {line}\n")
                    else:
                        markdown_content.append(f"{line}\n")
            
            markdown_content.append("\n")
        
        doc.close()
        
        # 写入Markdown文件
        with open(output_md, "w", encoding="utf-8") as f:
            f.write(''.join(markdown_content))

        return FileResponse(
            path=str(output_md),
            media_type="text/markdown",
            filename=f"converted_{file.filename.replace('.pdf', '.md')}"
        )

    except Exception as e:
        cleanup_temp_files(temp_pdf, output_md)
        raise HTTPException(status_code=500, detail=f"转换失败: {str(e)}")


# ==================== Word转Markdown ====================

@app.post("/api/word-to-markdown")
async def word_to_markdown(file: UploadFile = File(...)):
    """
    Word转Markdown
    使用pypandoc或手动解析Word文档
    """
    if not file.filename.lower().endswith(('.docx', '.doc')):
        raise HTTPException(status_code=400, detail="只支持Word文档(.docx, .doc)")

    temp_docx = TEMP_DIR / f"input_{datetime.now().strftime('%H%M%S')}{Path(file.filename).suffix}"
    output_md = TEMP_DIR / generate_filename("converted", "md")

    try:
        with open(temp_docx, "wb") as f:
            content = await file.read()
            f.write(content)

        # 使用python-docx解析Word文档
        try:
            from docx import Document
            doc = Document(str(temp_docx))
            
            markdown_content = []
            
            for para in doc.paragraphs:
                text = para.text.strip()
                if not text:
                    continue
                
                # 根据样式判断标题级别
                style_name = para.style.name if para.style else ''
                
                if 'Heading 1' in style_name or 'Title' in style_name:
                    markdown_content.append(f"# {text}\n\n")
                elif 'Heading 2' in style_name:
                    markdown_content.append(f"## {text}\n\n")
                elif 'Heading 3' in style_name:
                    markdown_content.append(f"### {text}\n\n")
                elif 'Heading 4' in style_name:
                    markdown_content.append(f"#### {text}\n\n")
                else:
                    # 检查是否为列表项
                    if para.style and 'List' in style_name:
                        markdown_content.append(f"- {text}\n")
                    else:
                        markdown_content.append(f"{text}\n\n")
            
            # 处理表格
            for table in doc.tables:
                markdown_content.append("\n")
                for i, row in enumerate(table.rows):
                    cells = [cell.text.strip() for cell in row.cells]
                    markdown_content.append("| " + " | ".join(cells) + " |\n")
                    if i == 0:
                        markdown_content.append("|" + "|".join(["---"] * len(cells)) + "|\n")
                markdown_content.append("\n")
            
            with open(output_md, "w", encoding="utf-8") as f:
                f.write(''.join(markdown_content))
                
        except ImportError:
            # 如果没有python-docx，尝试使用pypandoc
            try:
                import pypandoc
                output = pypandoc.convert_file(str(temp_docx), 'md', outputfile=str(output_md))
            except ImportError:
                # 如果都没有，简单返回提示
                with open(output_md, "w", encoding="utf-8") as f:
                    f.write(f"# 转换自: {file.filename}\n\n")
                    f.write("请安装 python-docx 或 pypandoc 以获得更好的转换效果。\n")

        return FileResponse(
            path=str(output_md),
            media_type="text/markdown",
            filename=f"converted_{Path(file.filename).stem}.md"
        )

    except Exception as e:
        cleanup_temp_files(temp_docx, output_md)
        raise HTTPException(status_code=500, detail=f"转换失败: {str(e)}")


# ==================== Excel转Markdown ====================

@app.post("/api/excel-to-markdown")
async def excel_to_markdown(file: UploadFile = File(...)):
    """
    Excel转Markdown表格
    使用openpyxl或pandas解析Excel文件
    """
    if not file.filename.lower().endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="只支持Excel文件(.xlsx, .xls)")

    temp_excel = TEMP_DIR / f"input_{datetime.now().strftime('%H%M%S')}{Path(file.filename).suffix}"
    output_md = TEMP_DIR / generate_filename("converted", "md")

    try:
        with open(temp_excel, "wb") as f:
            content = await file.read()
            f.write(content)

        # 使用openpyxl解析Excel
        try:
            from openpyxl import load_workbook
            wb = load_workbook(str(temp_excel))
            
            markdown_content = []
            
            for sheet_name in wb.sheetnames:
                sheet = wb[sheet_name]
                
                # 添加工作表标题
                markdown_content.append(f"# {sheet_name}\n\n")
                
                # 遍历所有行
                rows = list(sheet.iter_rows(values_only=True))
                if not rows:
                    continue
                
                # 生成Markdown表格
                for i, row in enumerate(rows):
                    # 过滤空行
                    if all(cell is None for cell in row):
                        continue
                    
                    # 格式化单元格
                    cells = []
                    for cell in row:
                        if cell is None:
                            cells.append("")
                        else:
                            cells.append(str(cell))
                    
                    markdown_content.append("| " + " | ".join(cells) + " |\n")
                    
                    # 第一行后添加分隔符
                    if i == 0:
                        markdown_content.append("|" + "|".join(["---"] * len(cells)) + "|\n")
                
                markdown_content.append("\n")
            
            with open(output_md, "w", encoding="utf-8") as f:
                f.write(''.join(markdown_content))
                
        except ImportError:
            # 如果没有openpyxl，尝试使用pandas
            try:
                import pandas as pd
                excel_file = pd.ExcelFile(str(temp_excel))
                
                markdown_content = []
                
                for sheet_name in excel_file.sheet_names:
                    df = pd.read_excel(excel_file, sheet_name=sheet_name)
                    markdown_content.append(f"# {sheet_name}\n\n")
                    markdown_content.append(df.to_markdown(index=False))
                    markdown_content.append("\n\n")
                
                with open(output_md, "w", encoding="utf-8") as f:
                    f.write(''.join(markdown_content))
                    
            except ImportError:
                with open(output_md, "w", encoding="utf-8") as f:
                    f.write(f"# 转换自: {file.filename}\n\n")
                    f.write("请安装 openpyxl 或 pandas 以获得更好的转换效果。\n")

        return FileResponse(
            path=str(output_md),
            media_type="text/markdown",
            filename=f"converted_{Path(file.filename).stem}.md"
        )

    except Exception as e:
        cleanup_temp_files(temp_excel, output_md)
        raise HTTPException(status_code=500, detail=f"转换失败: {str(e)}")


# ==================== 文件下载 ====================

@app.get("/api/download/{filename}")
async def download_file(filename: str):
    """下载处理后的文件"""
    file_path = OUTPUT_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="文件不存在")

    return FileResponse(
        path=str(file_path),
        media_type="application/octet-stream",
        filename=filename
    )


# ==================== 静态文件服务 ====================

app.mount("/outputs", StaticFiles(directory=str(OUTPUT_DIR)), name="outputs")


# ==================== 启动入口 ====================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)