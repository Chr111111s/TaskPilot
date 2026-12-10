// TaskPilot: un solo Jenkinsfile para los dos jobs.
//   TaskPilot-test (rama test) -> pruebas + despliegue en /front-test1 (stack taskpilot-test)
//   TaskPilot-prod (rama prod) -> despliegue en /front1 (stack taskpilot)
// Flujo: PR develop -> test (al mergear corre TaskPilot-test), PR test -> prod (corre TaskPilot-prod).
def ramaActual() {
    def rama = env.BRANCH_NAME ?: env.GIT_BRANCH ?: ''
    return rama.replaceFirst(/^(origin|refs\/heads)\//, '')
}

def ambiente() {
    return ['test', 'prod'].contains(ramaActual()) ? ramaActual() : null
}

pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        timeout(time: 45, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    triggers {
        githubPush()
    }

    stages {
        stage('Validar rama') {
            steps {
                script {
                    if (!ambiente()) {
                        error "Rama '${ramaActual()}' sin ambiente: solo test y prod despliegan."
                    }
                    echo "Rama ${ramaActual()}: ambiente ${ambiente()}."
                }
            }
        }

        stage('Backend: pruebas') {
            when { expression { ambiente() == 'test' } }
            options { timeout(time: 10, unit: 'MINUTES') }
            steps {
                sh '/var/lib/jenkins/deploy/run-tests.sh taskpilot'
            }
        }

        stage('Frontend: lint') {
            steps {
                dir('TaskPilotFront') {
                    sh 'npm ci --no-audit --no-fund'
                    sh 'npm run lint'
                }
            }
        }

        // Construye, levanta el stack taskpilot-test, recarga Nginx y hace smoke test HTTPS.
        stage('Desplegar test') {
            when { expression { ambiente() == 'test' } }
            steps {
                sh '/var/lib/jenkins/deploy/deploy.sh taskpilot test'
            }
        }

        stage('Desplegar produccion') {
            when { expression { ambiente() == 'prod' } }
            environment {
                IMAGE_TAG = 'latest'
            }
            steps {
                withCredentials([file(credentialsId: 'taskpilot-env', variable: 'TASKPILOT_ENV')]) {
                    sh '''
                        dc() {
                            docker compose \
                                --project-name taskpilot \
                                --file docker-compose.prod.yml \
                                --env-file "$TASKPILOT_ENV" "$@"
                        }
                        dc config -q
                        dc --parallel 1 build
                        dc up -d --no-build --remove-orphans --wait --wait-timeout 180
                    '''
                }
            }
        }

        stage('Smoke test HTTPS produccion') {
            when { expression { ambiente() == 'prod' } }
            steps {
                sh '''
                    DOMAIN=proyectos-ec2.duckdns.org
                    docker exec nginx nginx -s reload

                    for attempt in $(seq 1 15); do
                        page=$(curl -fsS --max-time 10 --resolve "$DOMAIN:443:127.0.0.1" \
                            "https://$DOMAIN/front1/" || true)
                        if [ -n "$page" ]; then
                            js=$(printf '%s\n' "$page" | awk -F '"' '/<script/{print $4; exit}')
                            health=$(curl -fsS --max-time 10 --resolve "$DOMAIN:443:127.0.0.1" \
                                "https://$DOMAIN/back1/actuator/health" || true)
                            if [ -n "$js" ] \
                                && curl -fsS --max-time 10 --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN$js" >/dev/null \
                                && printf '%s' "$health" | grep -q '"status":"UP"'; then
                                echo 'Frontend y backend de produccion responden por HTTPS.'
                                exit 0
                            fi
                        fi
                        sleep 2
                    done

                    echo 'El smoke test HTTPS de TaskPilot produccion no paso.'
                    exit 1
                '''
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'TaskPilot/target/surefire-reports/*.xml'
        }
        success {
            echo "Pipeline de TaskPilot (${ambiente()}) finalizado correctamente."
        }
        failure {
            echo "El pipeline de TaskPilot (${ambiente()}) fallo. Revisa las etapas."
        }
    }
}
