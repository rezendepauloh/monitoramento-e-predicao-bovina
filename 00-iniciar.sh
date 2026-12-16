#!/usr/bin/env bash
# =======================================================================
#   MONITORAMENTO E PREDIÇÃO BOVINA — CLI & AMBIENTE DOCKER (EMBRAPA/UFMS)
# =======================================================================

cd "$(dirname "$0")" || exit 1

# Paleta de Cores ANSI
C_RESET="\033[0m"
C_BOLD="\033[1m"
C_CYAN="\033[36m"
C_GREEN="\033[32m"
C_YELLOW="\033[33m"
C_RED="\033[31m"
C_MAGENTA="\033[35m"
C_GRAY="\033[90m"

APP_VERSION="$(tr -d ' \r\n' < VERSION 2>/dev/null || echo '1.0.0')"
DASHBOARD_PORT="${DASHBOARD_PORT:-8000}"
COLLECTOR_PORT="${COLLECTOR_PORT:-8080}"
export APP_VERSION DASHBOARD_PORT COLLECTOR_PORT

check_docker() {
    if ! command -v docker >/dev/null 2>&1; then
        echo -e "${C_RED}[ERRO] Docker não encontrado no PATH.${C_RESET}"
        exit 1
    fi
    if ! docker info >/dev/null 2>&1; then
        echo -e "${C_RED}[ERRO] O Docker daemon não está rodando.${C_RESET}"
        echo -e "${C_YELLOW}Inicie o serviço Docker (ou Docker Desktop) e tente novamente.${C_RESET}"
        exit 1
    fi
}

detect_ip() {
    LOCAL_IP=""
    if [ -f /proc/sys/fs/binfmt_misc/WSLInterop ] || [ -n "${WSL_DISTRO_NAME:-}" ]; then
        if command -v powershell.exe >/dev/null 2>&1; then
            WIN_IP=$(powershell.exe -NoProfile -Command "(Get-NetIPAddress -AddressFamily IPv4 | Where-Object { (\$_.IPAddress -like '192.168.*' -or \$_.IPAddress -like '10.*') -and \$_.IPAddress -notlike '192.168.56.*' -and \$_.InterfaceAlias -notlike '*Virtual*' -and \$_.InterfaceAlias -notlike '*vEthernet*' } | Select-Object -ExpandProperty IPAddress -First 1)" 2>/dev/null | tr -d '\r\n')
            [ -n "$WIN_IP" ] && LOCAL_IP="$WIN_IP"
        fi
    fi

    if [ -z "$LOCAL_IP" ]; then
        if command -v hostname >/dev/null 2>&1; then
            LOCAL_IP=$(hostname -I 2>/dev/null | awk '{print $1}')
        fi
        if [ -z "$LOCAL_IP" ] || [ "$LOCAL_IP" = "127.0.0.1" ]; then
            if command -v ip >/dev/null 2>&1; then
                LOCAL_IP=$(ip route get 1.1.1.1 2>/dev/null | grep -oP 'src \K\S+')
            fi
        fi
    fi

    [ -z "$LOCAL_IP" ] && LOCAL_IP="localhost"
    export HOST_IP="$LOCAL_IP"
}

open_browser() {
    local url="$1"
    if [ -f /proc/sys/fs/binfmt_misc/WSLInterop ] || [ -n "${WSL_DISTRO_NAME:-}" ]; then
        if command -v cmd.exe >/dev/null 2>&1; then
            cmd.exe /c start "$url" >/dev/null 2>&1 &
            return
        elif command -v powershell.exe >/dev/null 2>&1; then
            powershell.exe -NoProfile -Command "Start-Process '$url'" >/dev/null 2>&1 &
            return
        fi
    fi

    if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "$url" >/dev/null 2>&1 &
    elif command -v gnome-open >/dev/null 2>&1; then
        gnome-open "$url" >/dev/null 2>&1 &
    fi
}

ACTIVE_SERVICES=()
PRIMARY_URL="http://localhost:${DASHBOARD_PORT}/"

cleanup() {
    trap - INT TERM EXIT
    tput cnorm 2>/dev/null
    local rows
    rows=$(tput lines 2>/dev/null || echo 24)
    printf "\033[1;%dr" "$rows" 2>/dev/null
    printf "\033[%d;1H\n" "$rows" 2>/dev/null

    echo ""
    echo -e "${C_YELLOW}Encerrando containers do Monitoramento Bovino...${C_RESET}"
    if command -v docker >/dev/null 2>&1; then
        docker compose down
    fi
    echo -e "${C_GREEN}[OK] Containers finalizados com sucesso.${C_RESET}"
    exit 0
}

render_bottom_toolbar() {
    local rows cols sep_len
    rows=$(tput lines 2>/dev/null || echo 24)
    cols=$(tput cols 2>/dev/null || echo 80)
    sep_len=$(( cols - 2 ))
    [ "$sep_len" -lt 10 ] && sep_len=70

    tput sc 2>/dev/null
    printf "\033[%d;1H" $(( rows - 1 ))
    echo -ne "${C_GRAY}─${C_RESET}"
    printf "${C_GRAY}%.0s─${C_RESET}" $(seq 1 "$sep_len")
    printf "\033[K\n"
    printf " ${C_BOLD}[c]${C_RESET} ${C_YELLOW}Limpar Logs${C_RESET} | ${C_BOLD}[r]${C_RESET} ${C_CYAN}Reiniciar${C_RESET} | ${C_BOLD}[b]${C_RESET} ${C_GREEN}Navegador${C_RESET} | ${C_BOLD}[l]${C_RESET} ${C_MAGENTA}Links${C_RESET} | ${C_BOLD}[q]${C_RESET} ${C_RED}Encerrar${C_RESET}\033[K"
    tput rc 2>/dev/null
}

setup_terminal_split() {
    local rows
    rows=$(tput lines 2>/dev/null || echo 24)
    printf "\033[1;%dr" $(( rows - 2 )) 2>/dev/null
    render_bottom_toolbar
}

print_service_links() {
    echo -e "\n${C_GREEN}${C_BOLD}Serviços ativos e links de acesso:${C_RESET}"
    for svc in "${ACTIVE_SERVICES[@]}"; do
        if [ "$svc" = "dashboard" ]; then
            echo -e "  ${C_CYAN}Dashboard (ML & Mapas):${C_RESET}   http://localhost:${DASHBOARD_PORT}/"
            if [ "$HOST_IP" != "localhost" ]; then
                echo -e "  ${C_GRAY}  ↳ Rede local:${C_RESET}           http://${HOST_IP}:${DASHBOARD_PORT}/"
            fi
        elif [ "$svc" = "collector" ]; then
            echo -e "  ${C_GREEN}Apis Coletor (PWA):${C_RESET}       http://localhost:${COLLECTOR_PORT}/"
            if [ "$HOST_IP" != "localhost" ]; then
                echo -e "  ${C_GRAY}  ↳ Celular (mesmo Wi-Fi):${C_RESET} http://${HOST_IP}:${COLLECTOR_PORT}/"
            fi
        fi
    done
    echo ""
}

stream_interactive_logs() {
    local LOG_PID=""
    setup_terminal_split
    trap 'setup_terminal_split' WINCH

    docker compose logs -f --tail=80 "${ACTIVE_SERVICES[@]}" &
    LOG_PID=$!

    while kill -0 "$LOG_PID" 2>/dev/null; do
        if read -r -s -n 1 -t 1 key; then
            case "$key" in
                c|C)
                    clear
                    print_service_links
                    setup_terminal_split
                    ;;
                l|L)
                    print_service_links
                    ;;
                r|R)
                    kill "$LOG_PID" 2>/dev/null
                    clear
                    echo -e "${C_YELLOW}Reiniciando serviços: ${ACTIVE_SERVICES[*]}...${C_RESET}"
                    docker compose restart "${ACTIVE_SERVICES[@]}"
                    clear
                    print_service_links
                    setup_terminal_split
                    docker compose logs -f --tail=40 "${ACTIVE_SERVICES[@]}" &
                    LOG_PID=$!
                    ;;
                b|B)
                    open_browser "$PRIMARY_URL"
                    ;;
                q|Q)
                    kill "$LOG_PID" 2>/dev/null
                    cleanup
                    ;;
            esac
        fi
    done

    wait "$LOG_PID" 2>/dev/null
}

ensure_dashboard_assets() {
    local leaflet_dir="${SCRIPT_DIR}/apps/dashboard/static/vendor/leaflet"
    local css_file="${leaflet_dir}/leaflet.css"
    local js_file="${leaflet_dir}/leaflet.js"
    local layers_png="${leaflet_dir}/images/layers.png"
    local layers_2x="${leaflet_dir}/images/layers-2x.png"
    if [ -s "$css_file" ] && [ -s "$js_file" ] && [ -s "$layers_png" ] && [ -s "$layers_2x" ]; then
        return 0
    fi

    echo -e "${C_YELLOW}Baixando assets locais do Leaflet (OpenStreetMap) para o Dashboard...${C_RESET}"
    mkdir -p "${leaflet_dir}/images"
    local base_url="https://unpkg.com/leaflet@1.9.4/dist"
    if command -v curl >/dev/null 2>&1; then
        [ -s "$css_file" ] || curl -fsSL "${base_url}/leaflet.css" -o "$css_file" || echo -e "${C_RED}Aviso: falha ao baixar leaflet.css${C_RESET}"
        [ -s "$js_file" ] || curl -fsSL "${base_url}/leaflet.js" -o "$js_file" || echo -e "${C_RED}Aviso: falha ao baixar leaflet.js${C_RESET}"
        [ -s "$layers_png" ] || curl -fsSL "${base_url}/images/layers.png" -o "$layers_png" || true
        [ -s "$layers_2x" ] || curl -fsSL "${base_url}/images/layers-2x.png" -o "$layers_2x" || true
    elif command -v wget >/dev/null 2>&1; then
        [ -s "$css_file" ] || wget -qO "$css_file" "${base_url}/leaflet.css" || echo -e "${C_RED}Aviso: falha ao baixar leaflet.css${C_RESET}"
        [ -s "$js_file" ] || wget -qO "$js_file" "${base_url}/leaflet.js" || echo -e "${C_RED}Aviso: falha ao baixar leaflet.js${C_RESET}"
        [ -s "$layers_png" ] || wget -qO "$layers_png" "${base_url}/images/layers.png" || true
        [ -s "$layers_2x" ] || wget -qO "$layers_2x" "${base_url}/images/layers-2x.png" || true
    else
        echo -e "${C_RED}Aviso: curl/wget não encontrado para baixar o Leaflet localmente.${C_RESET}"
    fi
}

start_services() {
    local force_build="$1"
    shift
    ACTIVE_SERVICES=("$@")

    check_docker
    detect_ip

    for svc in "${ACTIVE_SERVICES[@]}"; do
        if [ "$svc" = "dashboard" ]; then
            ensure_dashboard_assets
            break
        fi
    done

    clear
    echo -e "${C_CYAN}${C_BOLD}================================================================${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}  Monitoramento e Predição Bovina — Serviços: ${ACTIVE_SERVICES[*]}${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}================================================================${C_RESET}"

    local -a UP_FLAGS=(-d)
    if [ "$force_build" = true ]; then
        UP_FLAGS+=(--build)
    else
        # Faz build automático apenas se alguma imagem ainda não existir
        for svc in "${ACTIVE_SERVICES[@]}"; do
            if [ -z "$(docker compose images -q "$svc" 2>/dev/null)" ]; then
                UP_FLAGS+=(--build)
                break
            fi
        done
    fi

    if ! docker compose up "${UP_FLAGS[@]}" "${ACTIVE_SERVICES[@]}"; then
        echo -e "${C_RED}[ERRO] Falha ao iniciar os serviços Docker.${C_RESET}"
        exit 1
    fi

    # Define URL principal para o botão [b] Navegador
    if [ "${ACTIVE_SERVICES[0]}" = "collector" ] && [ "${#ACTIVE_SERVICES[@]}" -eq 1 ]; then
        PRIMARY_URL="http://localhost:${COLLECTOR_PORT}/"
    else
        PRIMARY_URL="http://localhost:${DASHBOARD_PORT}/"
    fi

    print_service_links
    open_browser "$PRIMARY_URL"

    trap cleanup INT TERM EXIT
    stream_interactive_logs
}

run_preprocessing() {
    check_docker
    clear
    echo -e "${C_CYAN}${C_BOLD}Executando Pipeline de Pré-processamento (Polars) no Docker...${C_RESET}"
    echo -e "${C_GRAY}Entrada: ./data/raw/exp_* -> Saída: ./data/interim e ./data/processed${C_RESET}\n"
    if docker compose --profile pipeline run --rm --build preprocessing run --data-dir /data; then
        echo -e "\n${C_GREEN}[OK] Pré-processamento finalizado com sucesso!${C_RESET}"
    else
        echo -e "\n${C_RED}[ERRO] Falha durante o pré-processamento.${C_RESET}"
    fi
    [ -t 0 ] && read -r -p "Pressione ENTER para continuar..." _
}

run_benchmark_scenarios() {
    local -a scenarios=("$@")
    echo -e "\n${C_CYAN}Rodando benchmark para cenário(s): ${scenarios[*]}${C_RESET}"
    echo -e "${C_GRAY}Os resultados serão mesclados em ./data/models/benchmark_results.json (basta dar F5 no Dashboard).${C_RESET}\n"
    docker compose --profile pipeline run --rm --build prediction \
        benchmark --data-dir /data \
        --scenarios "${scenarios[@]}" \
        --methodologies jesus lomba rezende full \
        --models logistic_regression decision_tree random_forest extra_trees hist_gb
}

scenario_status_tag() {
    local target="$1"
    python3 - "$target" << 'PYEOF' 2>/dev/null || printf '\033[90m(pendente)\033[0m'
import json, sys
from datetime import datetime
from pathlib import Path

target = sys.argv[1]
if target == "__trained_model__":
    meta_path = Path("data/models/original_full_random_forest.meta.json")
    if not meta_path.exists():
        print("\033[90m(pendente)\033[0m", end="")
        sys.exit(0)
    data = json.loads(meta_path.read_text(encoding="utf-8"))
    ts_raw = data.get("trained_at")
    dt = datetime.fromisoformat(ts_raw).astimezone() if ts_raw else datetime.fromtimestamp(meta_path.stat().st_mtime)
    print(f"\033[32m(✔ treinado em {dt.strftime('%d/%m/%Y %H:%M:%S')})\033[0m", end="")
    sys.exit(0)

bench_path = Path("data/models/benchmark_results.json")
if not bench_path.exists():
    print("\033[90m(pendente)\033[0m", end="")
    sys.exit(0)

data = json.loads(bench_path.read_text(encoding="utf-8"))
runs = [r for r in data.get("runs", []) if r.get("scenario") == target]
if not runs:
    print("\033[90m(pendente)\033[0m", end="")
    sys.exit(0)

timestamps = [r.get("evaluated_at") for r in runs if r.get("evaluated_at")]
ts_raw = max(timestamps) if timestamps else data.get("generated_at")
dt = datetime.fromisoformat(ts_raw).astimezone() if ts_raw else datetime.fromtimestamp(bench_path.stat().st_mtime)
print(f"\033[32m(✔ rodado em {dt.strftime('%d/%m/%Y %H:%M:%S')} · {len(runs)} modelos)\033[0m", end="")
PYEOF
}

run_prediction() {
    check_docker
    clear
    echo -e "${C_CYAN}${C_BOLD}Pipeline de Predição (scikit-learn / StratifiedGroupKFold)${C_RESET}"
    echo -e "${C_GRAY}Cada cenário acumula automaticamente no benchmark_results.json (Dashboard atualiza no F5).${C_RESET}\n"
    echo -e "  ${C_GREEN}1${C_RESET} - Treinar modelo campeão rápido (~45s)        $(scenario_status_tag __trained_model__)"
    echo -e "  ${C_CYAN}2${C_RESET} - Benchmark cenário: ${C_BOLD}original${C_RESET}    (~11 min)    $(scenario_status_tag original)"
    echo -e "  ${C_CYAN}3${C_RESET} - Benchmark cenário: ${C_BOLD}expanded${C_RESET}    (~11 min)    $(scenario_status_tag expanded)"
    echo -e "  ${C_CYAN}4${C_RESET} - Benchmark cenário: ${C_BOLD}reduced_5s${C_RESET}  (~11 min)    $(scenario_status_tag reduced_5s)"
    echo -e "  ${C_CYAN}5${C_RESET} - Benchmark cenário: ${C_BOLD}reduced_10s${C_RESET} (~11 min)    $(scenario_status_tag reduced_10s)"
    echo -e "  ${C_CYAN}6${C_RESET} - Benchmark cenário: ${C_BOLD}reduced_20s${C_RESET} (~11 min)    $(scenario_status_tag reduced_20s)"
    echo -e "  ${C_CYAN}7${C_RESET} - Benchmark cenário: ${C_BOLD}reduced_30s${C_RESET} (~11 min)    $(scenario_status_tag reduced_30s)"
    echo -e "  ${C_MAGENTA}8${C_RESET} - Benchmark COMPLETO: ${C_BOLD}todos os 6 cenários${C_RESET} (~1h10min)"
    echo -e "  ${C_RED}0${C_RESET} - Voltar"
    echo ""
    read -r -p "Escolha [0-8]: " sub
    case "$sub" in
        1)
            docker compose --profile pipeline run --rm --build prediction \
                train --data-dir /data --scenario original --methodology full --model random_forest
            ;;
        2) run_benchmark_scenarios original ;;
        3) run_benchmark_scenarios expanded ;;
        4) run_benchmark_scenarios reduced_5s ;;
        5) run_benchmark_scenarios reduced_10s ;;
        6) run_benchmark_scenarios reduced_20s ;;
        7) run_benchmark_scenarios reduced_30s ;;
        8) run_benchmark_scenarios original expanded reduced_5s reduced_10s reduced_20s reduced_30s ;;
        0) return 0 ;;
        *) echo -e "${C_RED}Opção inválida.${C_RESET}" ;;
    esac
    echo ""
    [ -t 0 ] && read -r -p "Pressione ENTER para continuar..." _
}

run_tests() {
    clear
    python3 tests/run_all.py
    local status=$?
    [ -t 0 ] && read -r -p "Pressione ENTER para continuar..." _
    return "$status"
}

rebuild_all() {
    check_docker
    clear
    echo -e "${C_MAGENTA}${C_BOLD}Reconstruindo todas as imagens Docker (--no-cache)...${C_RESET}\n"
    docker compose --profile pipeline build --no-cache
    echo -e "\n${C_GREEN}[OK] Rebuild concluído!${C_RESET}"
    [ -t 0 ] && read -r -p "Pressione ENTER para continuar..." _
}

stop_system() {
    check_docker
    echo -e "${C_YELLOW}Encerrando todos os containers...${C_RESET}"
    docker compose --profile pipeline down
    echo -e "${C_GREEN}[OK] Containers encerrados.${C_RESET}"
}

show_menu() {
    clear
    echo -e "${C_CYAN}${C_BOLD}╔═════════════════════════════════════════════════════════════════╗${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║   MONITORAMENTO E PREDIÇÃO BOVINA v${APP_VERSION} — EMBRAPA / UFMS     ║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║                                                                 ║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_BOLD}Aplicações Web (Docker Compose):${C_RESET}                               ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_GREEN}1${C_RESET} - Iniciar TUDO (Dashboard :${DASHBOARD_PORT} + Apis Coletor :${COLLECTOR_PORT})        ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_GREEN}2${C_RESET} - Iniciar somente Dashboard Web (:${DASHBOARD_PORT})                      ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_GREEN}3${C_RESET} - Iniciar somente Apis Coletor PWA (:${COLLECTOR_PORT})                   ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║                                                                 ║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_BOLD}Pipelines & Manutenção:${C_RESET}                                        ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_CYAN}4${C_RESET} - Rodar Pipeline de Pré-processamento (Polars)               ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_CYAN}5${C_RESET} - Rodar Pipeline de Predição / Benchmark (scikit-learn)      ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_YELLOW}6${C_RESET} - Executar Testes Automatizados                              ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_MAGENTA}7${C_RESET} - Reconstruir imagens Docker (--no-cache)                    ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_YELLOW}8${C_RESET} - Parar containers (docker compose down)                     ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}║${C_RESET}  ${C_RED}0${C_RESET} - Sair                                                       ${C_CYAN}${C_BOLD}║${C_RESET}"
    echo -e "${C_CYAN}${C_BOLD}╚═════════════════════════════════════════════════════════════════╝${C_RESET}"
    echo ""
    read -r -p "Opção [0-8]: " opcao
    case "$opcao" in
        1) start_services false dashboard collector ;;
        2) start_services false dashboard ;;
        3) start_services false collector ;;
        4) run_preprocessing; show_menu ;;
        5) run_prediction; show_menu ;;
        6) run_tests; show_menu ;;
        7) rebuild_all; show_menu ;;
        8) stop_system; [ -t 0 ] && read -r -p "Pressione ENTER..." _; show_menu ;;
        0) exit 0 ;;
        *) echo -e "${C_RED}Opção inválida.${C_RESET}"; sleep 1; show_menu ;;
    esac
}

case "${1:-}" in
    --all|-a)
        start_services false dashboard collector
        ;;
    --dashboard|-dash)
        start_services false dashboard
        ;;
    --collector|-col)
        start_services false collector
        ;;
    --build|-b)
        start_services true dashboard collector
        ;;
    --preprocess|--prep)
        run_preprocessing
        ;;
    --predict|--ml)
        run_prediction
        ;;
    --test|--tests|-t)
        run_tests
        ;;
    --rebuild|-r)
        rebuild_all
        ;;
    --down|--stop|-d)
        stop_system
        ;;
    --help|-h)
        echo "Uso: ./00-iniciar.sh [OPÇÃO]"
        echo ""
        echo "Opções:"
        echo "  --all, -a           Inicia Dashboard (:${DASHBOARD_PORT}) + Apis Coletor (:${COLLECTOR_PORT})"
        echo "  --dashboard         Inicia somente o Dashboard Web (:${DASHBOARD_PORT})"
        echo "  --collector         Inicia somente o Apis Coletor PWA (:${COLLECTOR_PORT})"
        echo "  --build, -b         Reconstrói e inicia Dashboard + Apis Coletor"
        echo "  --preprocess        Executa o pipeline de pré-processamento no Docker"
        echo "  --predict           Executa treino/benchmark de ML no Docker"
        echo "  --test, -t          Executa testes automatizados"
        echo "  --rebuild, -r       Reconstrói todas as imagens Docker (--no-cache)"
        echo "  --down, -d          Para todos os containers"
        echo "  --help, -h          Exibe esta ajuda"
        echo "  (sem argumentos)    Abre o menu interativo"
        ;;
    *)
        show_menu
        ;;
esac
