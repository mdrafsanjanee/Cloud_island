export default {
  id: 'ec2',
  title: 'Robot Workshop',
  badge: '🤖',
  mascot: 'robot',
  done: 'The village server ran, and you stopped it when the work was over. You earned the E C 2 badge!',
  story: [
    { show: 'busy', text: 'The festival ticket list is too big for the old laptop. The village needs a computer that is always on.' },
    { show: 'robot', text: 'Beep! I am Bolt. In this workshop we rent computers in the cloud. The service is called Amazon E C 2.' },
    { show: 'instance', text: 'One rented virtual server is called an instance. You can start it in minutes.' },
    { show: 'ami', text: 'An A M I is the starting template. It decides the operating system and software on your new server.' },
    { show: 'type', text: 'The instance type sets its size: how much processor and memory it has. Bigger usually costs more.' },
    { show: 'guard', text: 'A security group is a firewall around the instance. It controls which traffic may come in and go out.' },
    { show: 'stop', text: 'Stop pauses a server, but its disk can still cost money. Terminate deletes the server for good.' },
  ],
  quiz: [
    { q: 'What is one virtual server in E C 2 called?', options: ['A bucket', 'An instance', 'A policy'], answer: 1, why: 'Each rented server is an instance.' },
    { q: 'What controls the traffic reaching an instance?', options: ['A security group', 'An A M I', 'An object'], answer: 0, why: 'It works as a firewall.' },
    { q: 'You need the server again tomorrow. What do you do tonight?', options: ['Terminate it', 'Delete the account', 'Stop it'], answer: 2, why: 'Stopping keeps it for later.' },
  ],
  tasks: [
    { event: 'launch', say: 'The village needs a computer that stays on. Let us rent a small one.',
      parts: [
        ['aws ec2', 'E C 2 is the service for renting computers.'],
        ['run-instances', 'This launches a new server.'],
        ['--image-id ami-village', 'Which starting template to use. It decides the operating system. Ours is a practice one.'],
        ['--instance-type t3.micro', 'The size. We pick a small one, because a small job does not need a big bill.'],
      ],
      after: 'Your server is launched. The code starting with i dash is its I D, its unique name.' },
    { event: 'describe', say: 'Let us check that the server is really running.',
      parts: [
        ['aws ec2', 'Ask the E C 2 service.'],
        ['describe-instances', 'This shows your servers with their I D, size and state. It only reads.'],
      ],
      after: 'It says running. While it runs, you pay for it.' },
    { event: 'stop', say: 'The work is done for today, so we should not keep paying for an idle server.',
      parts: [
        ['aws ec2', 'Call E C 2 again.'],
        ['stop-instances', 'Stop, not terminate. We want the same server again tomorrow.'],
        ['--instance-ids i-0abc0001', 'Which server to stop. You found this I D in the last step.'],
      ],
      after: 'Stopped. Computing charges pause, though its disk can still cost money.' },
  ],
};
