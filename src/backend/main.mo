import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  public type TaskStatus = {
    #pending;
    #approved;
    #rejected;
  };

  public type Task = {
    id : Nat;
    description : Text;
    submittedBy : Principal;
    dateAdded : Time.Time;
    points : Nat;
    review : Text;
    status : TaskStatus;
  };

  module Task {
    public func compare(task1 : Task, task2 : Task) : Order.Order {
      Nat.compare(task1.id, task2.id);
    };
  };

  var nextTaskId = 0;
  let tasks = Map.empty<Nat, Task>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  func getNextTaskId() : Nat {
    let id = nextTaskId;
    nextTaskId += 1;
    id;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func addTask(description : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add tasks");
    };

    let taskId = getNextTaskId();
    let newTask : Task = {
      id = taskId;
      description;
      submittedBy = caller;
      dateAdded = Time.now();
      points = 0;
      review = "";
      status = #pending;
    };

    tasks.add(taskId, newTask);
    taskId;
  };

  public query ({ caller }) func getMyTasks() : async [Task] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view their tasks");
    };

    tasks.values().filter(
      func(task) {
        task.submittedBy == caller;
      }
    ).toArray().sort();
  };

  public query ({ caller }) func getAllTasks() : async [Task] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view all tasks");
    };
    tasks.values().toArray().sort();
  };

  public shared ({ caller }) func updateTaskPoints(id : Nat, points : Nat, review : Text, status : TaskStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update task points");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) {
        let updatedTask : Task = {
          id = task.id;
          description = task.description;
          submittedBy = task.submittedBy;
          dateAdded = task.dateAdded;
          points;
          review;
          status;
        };

        tasks.add(id, updatedTask);
      };
    };
  };

  public shared ({ caller }) func deleteTask(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete tasks");
    };

    if (not tasks.containsKey(id)) {
      Runtime.trap("Task not found");
    };

    tasks.remove(id);
  };

  public query ({ caller }) func getMyTotalPoints() : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view their total points");
    };

    let myTasks = tasks.values().filter(
      func(task) {
        task.submittedBy == caller;
      }
    );

    myTasks.foldLeft(
      0,
      func(acc, task) {
        acc + task.points;
      },
    );
  };
};
