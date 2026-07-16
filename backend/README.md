# PDF Toolkit Backend

Python FastAPI后端服务，提供PDF转换和处理功能。

## 功能列表

| API端点 | 功能 | 实现库 |
|---------|------|--------|
| `/api/pdf-to-word` | PDF转Word | pdf2docx |
| `/api/pdf-to-images` | PDF转图片 | PyMuPDF |
| `/api/merge` | 合并PDF | pypdf |
| `/api/split` | 拆分PDF | pypdf |
| `/api/compress` | 压缩PDF | PyMuPDF |
| `/api/rotate` | 旋转PDF | PyMuPDF |

## 安装依赖

```bash
pip install -r requirements.txt
```

## 启动服务

### Windows
双击运行 `start.bat`

### Linux/Mac
```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API文档

启动服务后访问：
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 测试API

```bash
# 健康检查
curl http://localhost:8000/health

# PDF转Word
curl -X POST -F "file=@test.pdf" http://localhost:8000/api/pdf-to-word --output converted.docx

# 合并PDF
curl -X POST -F "files=@1.pdf" -F "files=@2.pdf" http://localhost:8000/api/merge --output merged.pdf
```

## 注意事项

1. **pdf2docx依赖**：首次使用PDF转Word功能时，可能需要额外下载模型文件
2. **临时文件**：处理后的文件保存在 `outputs/` 目录，建议定期清理
3. **内存限制**：大文件处理可能占用较多内存，建议限制文件大小在100MB以内