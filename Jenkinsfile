pipeline {
    agent any

    environment {
        IMAGE_NAME = "cr7ankit27/eventportal"
        IMAGE_TAG = "v2"
    }

    stages {

        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }


        stage('Build Docker Image') {
            steps {
                sh 'docker build -t eventportal:$IMAGE_TAG .'
            }
        }


        stage('Verify Docker Image') {
            steps {
                sh 'docker images | grep eventportal'
            }
        }


        stage('Tag Docker Image') {
            steps {
                sh 'docker tag eventportal:$IMAGE_TAG $IMAGE_NAME:$IMAGE_TAG'
            }
        }


        stage('Docker Login & Push') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    sh '''
                    echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin
                    
                    docker push $IMAGE_NAME:$IMAGE_TAG
                    
                    docker logout
                    '''
                }
            }
        }


        stage('Deploy to Kubernetes') {
            steps {
                sh '''
                kubectl set image deployment/eventportal-deployment \
                eventportal=$IMAGE_NAME:$IMAGE_TAG
                
                kubectl rollout status deployment/eventportal-deployment
                '''
            }
        }


        stage('Verify Kubernetes Deployment') {
            steps {
                sh '''
                kubectl get pods
                kubectl get deployment eventportal-deployment
                kubectl get services
                '''
            }
        }
    }


    post {

        success {
            echo 'Pipeline executed successfully!'
            echo 'Docker image pushed and Kubernetes deployment updated.'
        }

        failure {
            echo 'Pipeline failed.'
        }
    }
}