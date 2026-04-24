import http.server
import json
import os
from pathlib import Path

THUMB_NAMES = ['thumbnail', 'thumb', 'preview']
THUMB_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'gif']

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/api/templates':
            self.serve_templates()
        else:
            super().do_GET()

    def serve_templates(self):
        templates = []
        base = Path('templates')
        if base.exists():
            for cat_dir in sorted(base.iterdir()):
                if not cat_dir.is_dir():
                    continue
                for tmpl_dir in sorted(cat_dir.iterdir()):
                    if not tmpl_dir.is_dir():
                        continue
                    t = self.parse_template(cat_dir.name, tmpl_dir)
                    if t:
                        templates.append(t)

        body = json.dumps(templates, ensure_ascii=False).encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(body)

    def parse_template(self, category, tmpl_dir):
        thumbnail = None
        for name in THUMB_NAMES:
            for ext in THUMB_EXTS:
                p = tmpl_dir / f'{name}.{ext}'
                if p.exists():
                    thumbnail = str(p).replace('\\', '/')
                    break
            if thumbnail:
                break

        prompt = ''
        prompt_path = tmpl_dir / 'prompt.txt'
        if prompt_path.exists():
            prompt = prompt_path.read_text(encoding='utf-8').strip()

        md_file = None
        for f in tmpl_dir.iterdir():
            if f.suffix == '.md':
                md_file = str(f).replace('\\', '/')
                break

        title = tmpl_dir.name.replace('-', ' ').replace('_', ' ')

        return {
            'id': f"{category}/{tmpl_dir.name}",
            'title': title,
            'category': category,
            'thumbnail': thumbnail,
            'prompt': prompt,
            'mdFile': md_file,
        }

    def log_message(self, format, *args):
        pass

if __name__ == '__main__':
    os.chdir(Path(__file__).parent)
    port = 8000
    print(f'✅ 서버 시작됨: http://localhost:{port}')
    print('브라우저에서 위 주소를 열어주세요.')
    print('종료: Ctrl+C')
    http.server.HTTPServer(('', port), Handler).serve_forever()
