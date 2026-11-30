#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"

if ! command -v node >/dev/null || [[ $(node -p 'Number(process.versions.node.split(".")[0])') -lt 24 ]]; then
  echo "UfoliGo cần Node.js 24 trở lên. Cài Node rồi chạy lại tệp này."
  read -k 1 '?Nhấn phím bất kỳ để đóng...'
  exit 1
fi

url='http://127.0.0.1:4173/#dang-ky'
if curl --silent --fail --max-time 1 'http://127.0.0.1:4173/api/config' >/dev/null; then
  open "$url"
  exit 0
fi

node server/server.mjs &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null' EXIT INT TERM

for attempt in {1..40}; do
  if curl --silent --fail --max-time 1 'http://127.0.0.1:4173/api/config' >/dev/null; then
    echo 'UfoliGo đã mở. Giữ cửa sổ Terminal này để trang tiếp tục hoạt động.'
    open "$url"
    wait "$server_pid"
    exit $?
  fi
  sleep 0.25
done

echo 'Không khởi động được UfoliGo. Kiểm tra thông báo lỗi ở trên.'
read -k 1 '?Nhấn phím bất kỳ để đóng...'
exit 1
