#!/usr/bin/env python3
"""Мини-окно Bookmarks Manager — принимает URL и открывает форму."""

import sys
import os
import subprocess
import urllib.request
import urllib.parse


def check_server() -> bool:
    """Проверить, запущен ли dev-сервер на порту 5173."""
    try:
        resp = urllib.request.urlopen('http://localhost:5173/', timeout=2)
        return resp.status == 200
    except Exception:
        return False


def start_server():
    """Запустить vite dev-сервер в фоне."""
    root = os.path.dirname(os.path.abspath(__file__))
    proc = subprocess.Popen(
        ['npx', 'vite', '--host'],
        cwd=root,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        shell=True
    )
    print(f"[mini] Сервер запущен (PID={proc.pid})")
    import atexit
    atexit.register(lambda: proc.kill())
    return proc


def main():
    add_url = ''
    args = sys.argv[1:]
    for arg in args:
        if arg.startswith('http://') or arg.startswith('https://'):
            add_url = arg
            break

    query_parts = ['mini=1']
    if add_url:
        query_parts.append('add=1')
        query_parts.append(f'url={urllib.parse.quote(add_url, safe="")}')

    query = '&'.join(query_parts)
    app_url = f'http://localhost:5173/?{query}'

    print(f"[mini] Адрес: {app_url}")

    if not check_server():
        print("[mini] Запуск dev-сервера...")
        start_server()
        import time
        time.sleep(3)
        if not check_server():
            print("[mini] Не удалось запустить сервер")
            sys.exit(1)
        print("[mini] Сервер запущен")

    # PyWry окно — перенаправляем на наше приложение
    try:
        import pywry
    except ImportError:
        print("[mini] PyWry не установлен. Установите: pip install pywry")
        sys.exit(1)

    app = pywry.PyWry()

    # Показываем окно с редиректом на наше приложение
    landing = f'''<!DOCTYPE html>
<html><head>
  <meta http-equiv="refresh" content="0;url={app_url}">
  <style>
    body{{font-family:system-ui;background:#0f172a;color:#e2e8f0;
          display:flex;align-items:center;justify-content:center;
          height:100vh;margin:0;text-align:center;}}
    .spinner{{width:24px;height:24px;border:3px solid #334155;
             border-top-color:#6366f1;border-radius:50%;
             animation:spin .8s linear infinite;margin:0 auto 12px;}}
    @keyframes spin{{to{{transform:rotate(360deg)}}}}
  </style>
</head><body>
  <div><div class="spinner"></div>Загрузка...</div>
</body></html>'''

    app.show(
        landing,
        title='Bookmarks Manager',
        width=800,
        height=600,
        toolbars=[{'position': 'top', 'items': []}]
    )
    app.block()
    os._exit(0)


if __name__ == '__main__':
    main()
