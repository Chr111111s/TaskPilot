pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        timeout(time: 20, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    environment {
        IMAGE_TAG = "test-${BUILD_NUMBER}"
    }

    stages {
        stage('Backend: pruebas') {
            options {
                timeout(time: 8, unit: 'MINUTES')
            }
            environment {
                JAVA_HOME = '/usr/lib/jvm/java-25-openjdk-amd64'
            }
            steps {
                dir('TaskPilot') {
                    sh 'chmod +x mvnw && ./mvnw -B test'
                }
            }
        }

        stage('Frontend: lint y build') {
            steps {
                dir('TaskPilotFront') {
                    sh 'npm ci --no-audit --no-fund'
                    sh 'npm run lint'
                    sh 'npm run build'
                }
            }
        }

        stage('Docker: construir imagenes de prueba') {
            steps {
                sh 'docker build -t taskpilot-backend:${IMAGE_TAG} ./TaskPilot'
                sh 'docker build --build-arg VITE_API_BASE_URL=/api/v1 -t taskpilot-frontend:${IMAGE_TAG} ./TaskPilotFront'
            }
        }

        stage('Compose: validar configuracion') {
            steps {
                sh '''
                    DB_PASSWORD=ci \
                    MYSQL_ROOT_PASSWORD=ci \
                    JWT_SECRET=ci-ci-ci-ci-ci-ci-ci-ci-ci-ci-ci-ci \
                    docker compose -f docker-compose.yml config -q
                '''
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'TaskPilot/target/surefire-reports/*.xml'
        }
        success {
            echo 'Pipeline de pruebas de TaskPilot finalizado correctamente.'
        }
        failure {
            echo 'El pipeline de pruebas de TaskPilot fallo. Revisa las etapas y reportes.'
        }
    }
}
