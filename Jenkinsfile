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
                timeout(time: 4, unit: 'MINUTES')
            }
            environment {
                JAVA_HOME = '/usr/lib/jvm/java-25-openjdk-amd64'
            }
            steps {
                dir('TaskPilot') {
                    sh '''
                        chmod +x mvnw
                        docker run --rm \
                            --memory=640m \
                            --memory-swap=768m \
                            --cpus=1 \
                            -e MAVEN_OPTS="-Xms64m -Xmx256m -XX:MaxMetaspaceSize=256m -XX:ActiveProcessorCount=2" \
                            -v "$WORKSPACE/TaskPilot:/workspace" \
                            -v "$HOME/.m2:/root/.m2" \
                            -w /workspace \
                            maven:3.9-eclipse-temurin-25 \
                            ./mvnw -B -DforkCount=0 test
                    '''
                }
            }
        }

        stage('Frontend: lint y build') {
            steps {
                dir('TaskPilotFront') {
                    sh 'npm ci --no-audit --no-fund'
                    sh 'npm run lint'
                    sh 'VITE_BASE_PATH=/front1/ VITE_API_BASE_URL=/front1/api/v1 npm run build'
                }
            }
        }

        stage('Docker: construir imagenes de prueba') {
            steps {
                sh 'docker build -t taskpilot-backend:${IMAGE_TAG} ./TaskPilot'
                sh 'docker build --build-arg VITE_BASE_PATH=/front1/ --build-arg VITE_API_BASE_URL=/front1/api/v1 -t taskpilot-frontend:${IMAGE_TAG} ./TaskPilotFront'
            }
        }

        stage('Compose: validar configuracion') {
            steps {
                withCredentials([file(credentialsId: 'taskpilot-env', variable: 'TASKPILOT_ENV')]) {
                    sh '''
                        docker compose \
                            --project-name taskpilot \
                            --file docker-compose.prod.yml \
                            --env-file "$TASKPILOT_ENV" \
                            config -q
                    '''
                }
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
