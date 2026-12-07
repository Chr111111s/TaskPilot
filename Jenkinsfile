pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    parameters {
        string(name: 'IMAGE_TAG', defaultValue: 'latest', description: 'Tag de las imagenes taskpilot-backend y taskpilot-frontend')
        booleanParam(name: 'DEPLOY', defaultValue: false, description: 'Levantar la aplicacion con docker compose en este servidor')
    }

    environment {
        COMPOSE_PROJECT_NAME = 'taskpilot'
        COMPOSE_FILE = 'docker-compose.yml'
        IMAGE_TAG = "${params.IMAGE_TAG}"
    }

    stages {
        stage('Backend: pruebas') {
            environment {
                JAVA_HOME = '/usr/lib/jvm/java-25-openjdk-amd64'
            }
            steps {
                dir('TaskPilot') {
                    sh 'java -version'
                    sh 'chmod +x mvnw && ./mvnw -B clean test'
                }
            }
        }

        stage('Frontend: lint y build') {
            steps {
                dir('TaskPilotFront') {
                    sh 'npm ci'
                    sh 'npm run lint'
                    sh 'npm run build'
                }
            }
        }

        stage('Docker: construir imagenes') {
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
                    docker compose -f ${COMPOSE_FILE} config -q
                '''
            }
        }

        stage('Desplegar') {
            when {
                expression { params.DEPLOY }
            }
            steps {
                withCredentials([file(credentialsId: 'taskpilot-env', variable: 'TASKPILOT_ENV')]) {
                    sh '''
                        docker compose \
                            -p ${COMPOSE_PROJECT_NAME} \
                            -f ${COMPOSE_FILE} \
                            --env-file "$TASKPILOT_ENV" \
                            up -d --build --remove-orphans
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
            echo 'Pipeline de TaskPilot finalizado correctamente.'
        }
        failure {
            echo 'El pipeline fallo. Revisa los logs de las etapas y los reportes de pruebas.'
        }
    }
}
